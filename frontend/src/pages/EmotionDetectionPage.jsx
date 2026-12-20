import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Camera,
  ImagePlus,
  Play,
  RefreshCw,
  Smile,
  Sparkles,
  Upload,
  VideoOff,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { ALL_MOOD_META, getMoodMeta } from '../constants/moods';
import SongCard from '../components/SongCard';
import BiometricResultPanel from '../components/BiometricResultPanel';
import {
  EXPRESSION_MODES,
  aggregateFrameResults,
  analyzeMediaFrame,
  drawFaceMeshHud,
  loadFaceScannerModel,
} from '../utils/faceScannerEngine';

const MODE_ICONS = {
  quick: Zap,
  live: Activity,
  micro: Sparkles,
  photo: ImagePlus,
};

const QUICK_EMOTION_COUNT = Object.keys(ALL_MOOD_META).length;

export default function EmotionDetectionPage() {
  const { updateUserMood } = useAuth();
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
  const liveAnalysisRef = useRef(null);
  const scanModeRef = useRef('quick');

  const [scanMode, setScanMode] = useState('quick'); // 'quick' | 'live' | 'micro' | 'photo'
  const [modelStatus, setModelStatus] = useState('loading');
  const [cameraState, setCameraState] = useState('starting');
  const [cameraError, setCameraError] = useState('');

  const [liveAnalysis, setLiveAnalysis] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    scanModeRef.current = scanMode;
  }, [scanMode]);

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
      setCameraError('Webcam is unavailable here. Upload a photo or choose a mood manually.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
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
        setCameraError('Camera access blocked. Allow camera access or switch to Photo Upload.');
      } else {
        setCameraState('unavailable');
        setCameraError('No active webcam found. Switch to Photo Upload or pick a mood.');
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    if (scanMode !== 'photo') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [scanMode, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (uploadedFileUrl) URL.revokeObjectURL(uploadedFileUrl);
    };
  }, [uploadedFileUrl]);

  const submitAnalysisToEngine = useCallback(
    async ({ ensemble, blob = null }) => {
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
          expressionMode: scanModeRef.current,
          hourOfDay: new Date().getHours(),
        })
      );

      const { data } = await api.post('/emotion/detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const mergedResult = {
        ...data,
        emotionScores: data.emotionScores || ensemble.emotionScores,
        biometrics: ensemble.biometrics || data.biometrics,
      };

      setResult(mergedResult);
      updateUserMood(mergedResult.mood);
      return mergedResult;
    },
    [updateUserMood]
  );

  // Clean real-time expression reader loop
  useEffect(() => {
    if (cameraState !== 'active' || scanMode === 'photo') return undefined;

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

        const intervalMs = modelStatus === 'mediapipe' ? 90 : 240;
        if (!analyzing && now - lastAnalyzeTsRef.current >= intervalMs) {
          analyzing = true;
          lastAnalyzeTsRef.current = now;
          try {
            const frameData = await analyzeMediaFrame(video, modelRef.current, {
              isVideo: true,
              timestampMs: performance.now(),
              mode: scanModeRef.current,
            });
            if (!cancelled) {
              liveAnalysisRef.current = frameData;
              setLiveAnalysis(frameData);
            }
          } catch {
            // Skip dropped frame silently
          } finally {
            analyzing = false;
          }
        }

        if (hud && liveAnalysisRef.current) {
          drawFaceMeshHud(hud, liveAnalysisRef.current, {
            mirrored: true,
            scanning: scanningRef.current,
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

  const handleScanExpression = async () => {
    if (scanningRef.current || cameraState !== 'active' || !videoRef.current) return;
    setScanning(true);
    setCapturedPreview(null);

    try {
      const sampleCount = scanMode === 'live' ? 1 : scanMode === 'micro' ? 5 : 4;
      const frames = [];

      for (let i = 0; i < sampleCount; i += 1) {
        if (!videoRef.current || videoRef.current.readyState < 2) break;
        const frame = await analyzeMediaFrame(videoRef.current, modelRef.current, {
          isVideo: true,
          timestampMs: performance.now(),
          mode: scanMode,
        });
        if (frame.faceDetected) frames.push(frame);
        if (i < sampleCount - 1) await new Promise((r) => setTimeout(r, 120));
      }

      if (frames.length === 0 && liveAnalysisRef.current?.faceDetected) {
        frames.push(liveAnalysisRef.current);
      }

      if (frames.length === 0) {
        showToast('No face detected. Center your face and try again.', 'error');
        return;
      }

      const ensemble = aggregateFrameResults(frames);
      const { blob, dataUrl } = await captureVideoBlobAndPreview();
      if (dataUrl) setCapturedPreview(dataUrl);

      const res = await submitAnalysisToEngine({ ensemble, blob });
      showToast(`Detected ${res.mood} (${Math.round(res.confidence * 100)}%)`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Scan failed. Please retry.', 'error');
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
      const frame = await analyzeMediaFrame(img, bundle, { isVideo: false, mode: 'photo' });

      if (!frame.faceDetected) {
        showToast('No clear face found in that photo. Try a front-facing portrait.', 'error');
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
      showToast(`Detected ${res.mood} (${Math.round(res.confidence * 100)}%)`, 'success');
    } catch {
      showToast('Failed to analyze photo.', 'error');
    } finally {
      setScanning(false);
      e.target.value = '';
    }
  };

  const handleRetake = () => {
    setCapturedPreview(null);
    setResult(null);
    if (scanMode !== 'photo' && cameraState !== 'active') {
      startCamera();
    }
  };

  const handlePlayAllRecommended = () => {
    if (!result?.recommendations?.length) return;
    playSong(result.recommendations[0], result.recommendations);
  };

  const moodMeta = result ? getMoodMeta(result.mood) : null;
  const activeMoodData = liveAnalysis?.faceDetected ? getMoodMeta(liveAnalysis.mood) : null;
  const activeModeMeta = EXPRESSION_MODES.find((m) => m.id === scanMode) || EXPRESSION_MODES[0];

  return (
    <div className="space-y-6">
      {/* Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">AI Emotion Scanner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Reads {QUICK_EMOTION_COUNT} facial expressions on-device to suggest matching songs.
          </p>
        </div>

        {/* Minimal 4 Expression Modes */}
        <div className="flex flex-wrap gap-1.5">
          {EXPRESSION_MODES.map((mode) => {
            const Icon = MODE_ICONS[mode.id] || Sparkles;
            const active = scanMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setScanMode(mode.id);
                  setCapturedPreview(null);
                }}
                title={mode.hint}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                  active
                    ? 'border-violet-500 bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-md'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Clean Viewport */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-white/10 flex items-center justify-center">
            {scanMode === 'photo' ? (
              uploadedFileUrl ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    ref={uploadImgRef}
                    src={uploadedFileUrl}
                    alt="Uploaded portrait"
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
                  className="flex flex-col items-center justify-center gap-2.5 p-8 text-center text-slate-300 hover:text-white transition-colors"
                >
                  <div className="h-14 w-14 rounded-2xl bg-violet-500/20 border border-violet-400/40 flex items-center justify-center text-violet-300">
                    <Upload className="h-7 w-7" />
                  </div>
                  <p className="font-display font-bold text-base">Upload a Portrait Photo</p>
                  <p className="text-xs text-slate-400">JPG, PNG, or WebP</p>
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

            {scanMode !== 'photo' && cameraState === 'active' && !capturedPreview && activeMoodData && (
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-white pointer-events-none">
                <span>{activeMoodData.emoji}</span>
                <span>{liveAnalysis.mood}</span>
                <span className="text-cyan-300">{Math.round((liveAnalysis.confidence || 0) * 100)}%</span>
              </div>
            )}

            {scanning && (
              <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs flex flex-col items-center justify-center gap-2.5 text-white pointer-events-none">
                <div className="h-10 w-10 rounded-full border-3 border-cyan-400 border-t-transparent animate-spin" />
                <p className="text-xs font-semibold tracking-wide">Analyzing expression...</p>
              </div>
            )}

            {scanMode !== 'photo' && (cameraState === 'denied' || cameraState === 'unavailable') && (
              <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 text-center gap-3">
                <VideoOff className="h-9 w-9 text-rose-400" />
                <p className="font-semibold text-white">Webcam Unavailable</p>
                <p className="text-xs text-slate-400 max-w-sm">{cameraError}</p>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  <button type="button" onClick={startCamera} className="btn-primary text-xs">
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </button>
                  <button type="button" onClick={() => setScanMode('photo')} className="btn-secondary text-xs">
                    <ImagePlus className="h-3.5 w-3.5" /> Upload Photo
                  </button>
                  <button type="button" onClick={() => navigate('/moods')} className="btn-secondary text-xs">
                    <Smile className="h-3.5 w-3.5" /> Manual Mood
                  </button>
                </div>
              </div>
            )}

            {scanMode !== 'photo' && cameraState === 'starting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 gap-2">
                <Camera className="h-7 w-7 animate-pulse text-violet-400" />
                <p className="text-xs">Starting camera...</p>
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">{activeModeMeta.hint}</span>

            {scanMode === 'photo' ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={scanning}
                className="btn-primary px-6 py-2.5"
              >
                <Upload className="h-4 w-4" />
                {uploadedFileUrl ? 'Scan Another Photo' : 'Choose Portrait Photo'}
              </button>
            ) : (
              <button
                type="button"
                onClick={capturedPreview ? handleRetake : handleScanExpression}
                disabled={scanning || cameraState !== 'active'}
                className="btn-primary px-6 py-2.5"
              >
                <Sparkles className="h-4 w-4" />
                {scanning
                  ? 'Scanning...'
                  : capturedPreview
                  ? 'Retake'
                  : scanMode === 'live'
                  ? 'Lock Live Expression'
                  : scanMode === 'micro'
                  ? 'Detect Micro-Expression'
                  : 'Scan Expression'}
              </button>
            )}
          </div>
        </div>

        {/* Clean Result Card */}
        <div className="lg:col-span-5">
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

      {/* Personalized Song Suggestions */}
      {result?.recommendations?.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">
                Recommended for {result.mood}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked using multi-emotion blending, tempo/energy alignment & your listening taste.
              </p>
            </div>
            <button type="button" onClick={handlePlayAllRecommended} className="btn-primary text-xs">
              <Play className="h-3.5 w-3.5" /> Play Mix ({result.recommendations.length})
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
