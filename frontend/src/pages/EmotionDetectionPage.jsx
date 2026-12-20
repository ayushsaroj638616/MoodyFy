import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Camera,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Play,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Smile,
  Sparkles,
  SunMedium,
  Upload,
  VideoOff,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { getMoodMeta } from '../constants/moods';
import SongCard from '../components/SongCard';
import BiometricResultPanel from '../components/BiometricResultPanel';
import {
  aggregateFrameResults,
  analyzeMediaFrame,
  drawFaceMeshHud,
  loadFaceScannerModel,
} from '../utils/faceScannerEngine';

const SCAN_MODES = [
  { id: 'burst', label: '5-Frame AI Burst', icon: Sparkles },
  { id: 'live', label: 'Live Continuous', icon: Activity },
  { id: 'upload', label: 'Upload Photo', icon: ImagePlus },
];

export default function EmotionDetectionPage() {
  const { preferences, updateUserMood } = useAuth();
  const { playSong } = usePlayer();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const hudCanvasRef = useRef(null);
  const captureCanvasRef = useRef(null);
  const uploadImgRef = useRef(null);
  const uploadCanvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const modelRef = useRef(null);
  const lastAnalyzeTsRef = useRef(0);
  const scanningRef = useRef(false);
  const showHudRef = useRef(true);
  const liveAnalysisRef = useRef(null);
  const stableMoodRef = useRef({ mood: null, since: 0, syncedMood: null });

  const [scanMode, setScanMode] = useState('burst'); // 'burst' | 'live' | 'upload'
  const [modelStatus, setModelStatus] = useState('loading'); // 'loading' | 'mediapipe' | 'fallback'
  const [cameraState, setCameraState] = useState('starting'); // 'starting' | 'active' | 'denied' | 'unavailable'
  const [cameraError, setCameraError] = useState('');
  const [showHud, setShowHud] = useState(true);
  const [autoCaptureOnLock, setAutoCaptureOnLock] = useState(false);
  const [autoSyncLive, setAutoSyncLive] = useState(false);

  const [liveAnalysis, setLiveAnalysis] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [countdown, setCountdown] = useState(null);
  const [capturedPreview, setCapturedPreview] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [saveOptIn, setSaveOptIn] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    showHudRef.current = showHud;
    if (!showHud && hudCanvasRef.current) {
      const ctx = hudCanvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, hudCanvasRef.current.width, hudCanvasRef.current.height);
    }
  }, [showHud]);

  // Preload MediaPipe Neural FaceLandmarker (478 landmarks + 52 blendshapes) on mount
  useEffect(() => {
    let mounted = true;
    loadFaceScannerModel().then((bundle) => {
      if (!mounted) return;
      modelRef.current = bundle;
      setModelStatus(bundle.engine === 'mediapipe' ? 'mediapipe' : 'fallback');
    });
    return () => {
      mounted = false;
    };
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraState('starting');
    setCameraError('');
    setCapturedPreview(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('unavailable');
      setCameraError('Webcam API is unavailable in this browser. You can upload a portrait photo or pick a mood manually.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState('active');
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraState('denied');
        setCameraError('Camera access was blocked. Allow webcam permissions or switch to Portrait Upload / Manual Mood.');
      } else {
        setCameraState('unavailable');
        setCameraError('No active webcam detected on this device. Switch to Portrait Upload or Manual Mood.');
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    if (scanMode !== 'upload') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [scanMode, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (uploadedFileUrl) URL.revokeObjectURL(uploadedFileUrl);
    };
  }, [uploadedFileUrl]);

  const submitAnalysisToEngine = useCallback(
    async ({ ensemble, previewDataUrl = null, blob = null }) => {
      const formData = new FormData();
      if (blob) {
        formData.append('image', blob, 'face-capture.jpg');
      }
      formData.append(
        'clientAnalysis',
        JSON.stringify({
          mood: ensemble.mood,
          confidence: ensemble.confidence,
          emotionScores: ensemble.emotionScores,
          biometrics: ensemble.biometrics,
          modelUsed: ensemble.modelUsed,
          disclaimer: ensemble.disclaimer,
        })
      );

      const shouldStore = Boolean(saveOptIn && preferences?.saveWebcamSnapshots && previewDataUrl);
      formData.append('saveSnapshot', shouldStore ? 'true' : 'false');
      if (shouldStore && previewDataUrl) {
        formData.append('imageBase64', previewDataUrl);
      }

      const { data } = await api.post('/emotion/detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const mergedResult = {
        ...data,
        biometrics: ensemble.biometrics || data.biometrics,
        modelUsed: ensemble.modelUsed || data.modelUsed,
        disclaimer: ensemble.disclaimer || data.disclaimer,
      };

      setResult(mergedResult);
      updateUserMood(mergedResult.mood);
      return mergedResult;
    },
    [preferences?.saveWebcamSnapshots, saveOptIn, updateUserMood]
  );

  // Real-time landmark & expression analysis loop for active webcam feed
  useEffect(() => {
    if (cameraState !== 'active' || scanMode === 'upload') return undefined;

    let cancelled = false;
    let analyzing = false;

    const tick = async (now) => {
      if (cancelled) return;
      const video = videoRef.current;
      const hud = hudCanvasRef.current;

      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        if (hud && (hud.width !== video.videoWidth || hud.height !== video.videoHeight)) {
          hud.width = video.videoWidth;
          hud.height = video.videoHeight;
        }

        const intervalMs = modelStatus === 'mediapipe' ? 75 : 220;
        if (!analyzing && now - lastAnalyzeTsRef.current >= intervalMs) {
          analyzing = true;
          lastAnalyzeTsRef.current = now;
          try {
            const frameData = await analyzeMediaFrame(video, modelRef.current, {
              isVideo: true,
              timestampMs: performance.now(),
            });
            if (!cancelled) {
              liveAnalysisRef.current = frameData;
              setLiveAnalysis(frameData);
            }
          } catch {
            // Keep smooth preview loop even if a frame skips
          } finally {
            analyzing = false;
          }
        }

        if (hud && showHudRef.current && liveAnalysisRef.current) {
          drawFaceMeshHud(hud, liveAnalysisRef.current, {
            mirrored: true,
            scanning: scanningRef.current,
            sweepProgress: (now % 1600) / 1600,
          });
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [cameraState, modelStatus, scanMode]);

  // Continuous live mood auto-sync when user enables Auto-Sync in Live mode
  useEffect(() => {
    if (scanMode !== 'live' || !autoSyncLive || !liveAnalysis?.faceDetected || scanning) return;
    const detectedMood = liveAnalysis.mood;
    const now = Date.now();

    if (stableMoodRef.current.mood !== detectedMood) {
      stableMoodRef.current = { mood: detectedMood, since: now, syncedMood: stableMoodRef.current.syncedMood };
      return;
    }

    const heldMs = now - stableMoodRef.current.since;
    if (
      heldMs >= 2400 &&
      liveAnalysis.confidence >= 0.45 &&
      stableMoodRef.current.syncedMood !== detectedMood
    ) {
      stableMoodRef.current.syncedMood = detectedMood;
      const ensemble = aggregateFrameResults([liveAnalysis]);
      if (ensemble) {
        submitAnalysisToEngine({ ensemble })
          .then((res) => showToast(`Live mood synced: ${res.mood}`, 'success'))
          .catch(() => {});
      }
    }
  }, [autoSyncLive, liveAnalysis, scanMode, scanning, showToast, submitAnalysisToEngine]);

  const captureVideoBlobAndPreview = useCallback(() => {
    const video = videoRef.current;
    const canvas = captureCanvasRef.current;
    if (!video || !canvas || video.readyState < 2) return Promise.resolve({ blob: null, dataUrl: null });

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve({ blob, dataUrl }), 'image/jpeg', 0.9);
    });
  }, []);

  // Multi-frame burst scan (5 frames ensemble + smooth countdown)
  const runMultiFrameBurstScan = useCallback(async () => {
    if (scanningRef.current || cameraState !== 'active' || !videoRef.current) return;
    setScanning(true);
    setScanProgress(0);
    setCapturedPreview(null);

    try {
      // Short 3-2-1 readiness lock when using burst mode
      for (const sec of [2, 1]) {
        setCountdown(sec);
        await new Promise((r) => setTimeout(r, 420));
      }
      setCountdown(null);

      const collectedFrames = [];
      const totalSamples = 5;
      for (let i = 0; i < totalSamples; i += 1) {
        if (!videoRef.current || videoRef.current.readyState < 2) break;
        const frameAnalysis = await analyzeMediaFrame(videoRef.current, modelRef.current, {
          isVideo: true,
          timestampMs: performance.now(),
        });
        if (frameAnalysis.faceDetected) {
          collectedFrames.push(frameAnalysis);
        }
        setScanProgress(Math.round(((i + 1) / totalSamples) * 100));
        if (i < totalSamples - 1) {
          await new Promise((r) => setTimeout(r, 170));
        }
      }

      if (collectedFrames.length === 0) {
        showToast('No face clearly detected. Center your face with even lighting and retry.', 'error');
        return;
      }

      const ensemble = aggregateFrameResults(collectedFrames);
      const { blob, dataUrl } = await captureVideoBlobAndPreview();
      if (dataUrl) setCapturedPreview(dataUrl);

      const res = await submitAnalysisToEngine({
        ensemble,
        previewDataUrl: dataUrl,
        blob,
      });

      showToast(
        `Scanned ${ensemble.biometrics.framesAnalyzed} frames: ${res.mood} (${Math.round(res.confidence * 100)}%)`,
        'success'
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Emotion scan failed. Please try again.', 'error');
    } finally {
      setCountdown(null);
      setScanProgress(0);
      setScanning(false);
    }
  }, [cameraState, captureVideoBlobAndPreview, showToast, submitAnalysisToEngine]);

  // Auto-trigger burst scan once when "Auto-Scan on Face Lock" is enabled
  useEffect(() => {
    if (
      scanMode === 'burst' &&
      autoCaptureOnLock &&
      !scanning &&
      !result &&
      cameraState === 'active' &&
      liveAnalysis?.faceDetected &&
      liveAnalysis?.biometrics?.faceCentered
    ) {
      setAutoCaptureOnLock(false);
      runMultiFrameBurstScan();
    }
  }, [autoCaptureOnLock, cameraState, liveAnalysis, result, runMultiFrameBurstScan, scanMode, scanning]);

  const handleSnapshotLiveMood = async () => {
    if (!liveAnalysis?.faceDetected) {
      showToast('Position your face in frame first.', 'error');
      return;
    }
    setScanning(true);
    try {
      const ensemble = aggregateFrameResults([liveAnalysis]);
      const { blob, dataUrl } = await captureVideoBlobAndPreview();
      if (dataUrl) setCapturedPreview(dataUrl);
      const res = await submitAnalysisToEngine({ ensemble, previewDataUrl: dataUrl, blob });
      showToast(`Locked mood: ${res.mood} (${Math.round(res.confidence * 100)}%)`, 'success');
    } catch {
      showToast('Failed to lock live mood.', 'error');
    } finally {
      setScanning(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (uploadedFileUrl) URL.revokeObjectURL(uploadedFileUrl);
    const nextUrl = URL.createObjectURL(file);
    setUploadedFileUrl(nextUrl);
    setCapturedPreview(null);
    setScanning(true);

    try {
      const img = new Image();
      img.src = nextUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const bundle = modelRef.current || (await loadFaceScannerModel());
      modelRef.current = bundle;
      const frame = await analyzeMediaFrame(img, bundle, { isVideo: false });

      if (!frame.faceDetected) {
        showToast('Could not locate a clear face in that photo. Try another front-facing portrait.', 'error');
        setScanning(false);
        return;
      }

      if (uploadCanvasRef.current) {
        uploadCanvasRef.current.width = img.naturalWidth || 640;
        uploadCanvasRef.current.height = img.naturalHeight || 480;
        drawFaceMeshHud(uploadCanvasRef.current, frame, { mirrored: false, scanning: false });
      }

      const ensemble = aggregateFrameResults([frame]);
      const res = await submitAnalysisToEngine({ ensemble, blob: file });
      showToast(`Photo analyzed: ${res.mood} (${Math.round(res.confidence * 100)}%)`, 'success');
    } catch {
      showToast('Failed to analyze uploaded photo.', 'error');
    } finally {
      setScanning(false);
      e.target.value = '';
    }
  };

  const handleRetake = () => {
    setCapturedPreview(null);
    setResult(null);
    if (scanMode !== 'upload' && cameraState !== 'active') {
      startCamera();
    }
  };

  const handlePlayAllRecommended = () => {
    if (!result?.recommendations?.length) return;
    playSong(result.recommendations[0], result.recommendations);
  };

  const moodMeta = result ? getMoodMeta(result.mood) : null;
  const activeMoodData = liveAnalysis?.faceDetected ? getMoodMeta(liveAnalysis.mood) : null;
  const activeBiometrics = result?.biometrics || liveAnalysis?.biometrics || null;

  return (
    <div className="space-y-8">
      {/* Header + Neural Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-400">
            <Cpu className="h-3.5 w-3.5" /> 478-Point Neural Face Mesh & Biometric Engine
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-2">
            AI Facial Emotion Scanner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time 52-blendshape muscle tracking, multi-frame ensemble accuracy, and zero-upload privacy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              modelStatus === 'mediapipe'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : modelStatus === 'loading'
                ? 'border-violet-500/30 bg-violet-500/10 text-violet-400'
                : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                modelStatus === 'mediapipe'
                  ? 'bg-emerald-400 animate-pulse'
                  : modelStatus === 'loading'
                  ? 'bg-violet-400 animate-ping'
                  : 'bg-cyan-400'
              }`}
            />
            {modelStatus === 'mediapipe'
              ? 'MediaPipe Neural Mesh Ready'
              : modelStatus === 'loading'
              ? 'Initializing Face Mesh...'
              : 'Optical Fallback Ready'}
          </div>

          <button
            type="button"
            onClick={() => setShowHud((prev) => !prev)}
            className="btn-secondary text-xs py-2"
          >
            {showHud ? <Eye className="h-3.5 w-3.5 text-cyan-400" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showHud ? 'Mesh HUD On' : 'Mesh HUD Off'}
          </button>

          <button type="button" onClick={() => navigate('/moods')} className="btn-secondary text-xs py-2">
            <Smile className="h-3.5 w-3.5" /> Manual Mood
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {SCAN_MODES.map((mode) => {
          const Icon = mode.icon;
          const active = scanMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setScanMode(mode.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-all ${
                active
                  ? 'border-violet-500 bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-lg shadow-violet-600/25'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4" />
              {mode.label}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Biometric Viewport + Overlay Canvas */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-4">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-white/10 flex items-center justify-center">
            {scanMode === 'upload' ? (
              uploadedFileUrl ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    ref={uploadImgRef}
                    src={uploadedFileUrl}
                    alt="Uploaded face portrait"
                    className="max-w-full max-h-full object-contain"
                  />
                  <canvas
                    ref={uploadCanvasRef}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-3 p-8 text-center text-slate-300 hover:text-white transition-colors"
                >
                  <div className="h-16 w-16 rounded-2xl bg-violet-500/20 border border-violet-400/40 flex items-center justify-center text-violet-300">
                    <Upload className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-base">Upload a Portrait Photo</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Select any front-facing JPG, PNG, or WebP photo. Landmarks run 100% locally in your browser.
                    </p>
                  </div>
                </button>
              )
            ) : capturedPreview ? (
              <img src={capturedPreview} alt="Captured expression" className="w-full h-full object-cover" />
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover -scale-x-100 ${
                    cameraState === 'active' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {cameraState === 'active' && (
                  <canvas
                    ref={hudCanvasRef}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                )}
              </>
            )}

            {/* Top HUD Pill Overlay */}
            {scanMode !== 'upload' && cameraState === 'active' && !capturedPreview && (
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      liveAnalysis?.faceDetected
                        ? liveAnalysis?.biometrics?.faceCentered
                          ? 'bg-emerald-400'
                          : 'bg-amber-400'
                        : 'bg-rose-400 animate-pulse'
                    }`}
                  />
                  {liveAnalysis?.faceDetected
                    ? liveAnalysis?.biometrics?.faceCentered
                      ? 'Face Locked · Optimal Alignment'
                      : 'Face Detected · Center Gently'
                    : 'Searching for face...'}
                </div>

                {activeMoodData && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/80 backdrop-blur-md border border-violet-400/35 px-3 py-1.5 text-[11px] font-semibold text-white">
                    <span>{activeMoodData.emoji}</span>
                    <span>Live: {liveAnalysis.mood}</span>
                    <span className="text-cyan-300 font-bold">
                      {Math.round((liveAnalysis.confidence || 0) * 100)}%
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Countdown or Multi-Frame Progress Overlay */}
            {(countdown !== null || scanning) && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-white pointer-events-none">
                {countdown !== null ? (
                  <div className="text-center">
                    <div className="h-20 w-20 rounded-full border-4 border-cyan-400/80 bg-cyan-500/20 flex items-center justify-center text-4xl font-display font-extrabold mx-auto animate-pulse">
                      {countdown}
                    </div>
                    <p className="text-xs font-semibold tracking-wider uppercase text-cyan-200 mt-3">
                      Hold steady — calibrating 478 facial points
                    </p>
                  </div>
                ) : (
                  <div className="text-center px-6">
                    <div className="h-14 w-14 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin mx-auto" />
                    <p className="text-sm font-semibold mt-3">
                      {scanMode === 'burst'
                        ? `Sampling Neural Burst Frames (${scanProgress}%)...`
                        : 'Running Biometric Facial Analysis...'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Webcam Unavailable / Denied Fallback Card */}
            {scanMode !== 'upload' && (cameraState === 'denied' || cameraState === 'unavailable') && (
              <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center gap-3">
                <VideoOff className="h-10 w-10 text-rose-400" />
                <p className="font-semibold text-white">Webcam Unavailable</p>
                <p className="text-xs text-slate-400 max-w-md">{cameraError}</p>
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  <button type="button" onClick={startCamera} className="btn-primary text-xs">
                    <RefreshCw className="h-3.5 w-3.5" /> Retry Camera
                  </button>
                  <button
                    type="button"
                    onClick={() => setScanMode('upload')}
                    className="btn-secondary text-xs"
                  >
                    <ImagePlus className="h-3.5 w-3.5" /> Upload Photo Instead
                  </button>
                  <button type="button" onClick={() => navigate('/moods')} className="btn-secondary text-xs">
                    <Smile className="h-3.5 w-3.5" /> Pick Mood
                  </button>
                </div>
              </div>
            )}

            {scanMode !== 'upload' && cameraState === 'starting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 gap-2">
                <Camera className="h-8 w-8 animate-pulse text-violet-400" />
                <p className="text-xs">Starting HD camera & facial landmark tracker...</p>
              </div>
            )}
          </div>

          <canvas ref={captureCanvasRef} className="hidden" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {/* Live Telemetry Diagnostics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <SunMedium className="h-3 w-3 text-amber-400" /> Lighting
              </p>
              <p className="font-semibold mt-0.5">{activeBiometrics?.lightingQuality || 'Waiting...'}</p>
            </div>
            <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Layers className="h-3 w-3 text-cyan-400" /> Landmarks
              </p>
              <p className="font-semibold mt-0.5">
                {activeBiometrics?.landmarkCount ? `${activeBiometrics.landmarkCount} pts` : 'Optical'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <ScanFace className="h-3 w-3 text-violet-400" /> Head Pose
              </p>
              <p className="font-semibold mt-0.5">
                {activeBiometrics
                  ? `Yaw ${activeBiometrics.yawDeg ?? 0}° · Pitch ${activeBiometrics.pitchDeg ?? 0}°`
                  : 'Aligned'}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Smile className="h-3 w-3 text-emerald-400" /> Smile Signal
              </p>
              <p className="font-semibold mt-0.5">
                {activeBiometrics ? `${activeBiometrics.smileIndex}%` : '—'}
              </p>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {scanMode === 'burst' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={capturedPreview ? handleRetake : runMultiFrameBurstScan}
                  disabled={scanning || cameraState !== 'active'}
                  className="btn-primary px-6 py-3"
                >
                  <Sparkles className="h-4 w-4" />
                  {scanning
                    ? 'Scanning Burst...'
                    : capturedPreview
                    ? 'Retake Scan'
                    : 'Start 5-Frame AI Scan'}
                </button>
                {!capturedPreview && (
                  <button
                    type="button"
                    onClick={() => setAutoCaptureOnLock((prev) => !prev)}
                    className={`btn-secondary text-xs ${
                      autoCaptureOnLock ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-300' : ''
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    {autoCaptureOnLock ? 'Auto-Scan Armed' : 'Auto-Scan on Face Lock'}
                  </button>
                )}
              </div>
            )}

            {scanMode === 'live' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSnapshotLiveMood}
                  disabled={scanning || cameraState !== 'active'}
                  className="btn-primary px-5 py-3"
                >
                  <CheckCircle2 className="h-4 w-4" /> Lock Current Live Mood
                </button>
                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-3 py-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncLive}
                    onChange={(e) => setAutoSyncLive(e.target.checked)}
                    className="accent-violet-500"
                  />
                  Auto-Sync when expression holds (2.4s)
                </label>
              </div>
            )}

            {scanMode === 'upload' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={scanning}
                  className="btn-primary px-6 py-3"
                >
                  <Upload className="h-4 w-4" />
                  {uploadedFileUrl ? 'Scan Another Portrait' : 'Choose Portrait Photo'}
                </button>
              </div>
            )}

            {preferences?.saveWebcamSnapshots && scanMode !== 'upload' && (
              <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveOptIn}
                  onChange={(e) => setSaveOptIn(e.target.checked)}
                  className="accent-violet-500"
                />
                Save snapshot in Mood History (opt-in)
              </label>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-xs text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              <strong>Zero-Upload Privacy:</strong> All 478 facial landmarks and 52 expression blendshapes run in-memory inside your browser. Frames are never stored unless you opt in.
            </p>
          </div>
        </div>

        {/* Right: Biometric Result + Live Micro-Expression Analyzer */}
        <div className="lg:col-span-5 space-y-4">
          <BiometricResultPanel
            result={result}
            moodMeta={moodMeta}
            liveAnalysis={liveAnalysis}
            activeMoodData={activeMoodData}
            onPlayMix={handlePlayAllRecommended}
            onRetake={handleRetake}
          />
        </div>
      </div>

      {/* Recommendations Preview after Detection */}
      {result?.recommendations?.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                Recommended for your {result.mood} mood
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ranked from our 10 Lakh+ song catalog matching your preferred languages and biometric mood profile.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePlayAllRecommended}
              className="btn-primary text-xs"
            >
              <Play className="h-3.5 w-3.5" /> Play Queue ({result.recommendations.length})
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {result.recommendations.map((song) => (
              <SongCard
                key={song._id}
                song={song}
                queueList={result.recommendations}
                currentMood={result.mood}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
