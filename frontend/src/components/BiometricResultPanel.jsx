import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Lock, Play, RefreshCw } from 'lucide-react';
import { EMOTION_LABELS } from '../utils/faceScannerEngine';

export default function BiometricResultPanel({
  result,
  moodMeta,
  liveAnalysis,
  activeMoodData,
  onPlayMix,
  onRetake,
}) {
  const navigate = useNavigate();

  if (result && moodMeta) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel rounded-3xl p-6 bg-gradient-to-br ${moodMeta.gradient} border ${moodMeta.border} space-y-5`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-5xl">{moodMeta.emoji}</span>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-300">
                Detected Emotion
              </p>
              <h2 className="font-display text-3xl font-extrabold">{result.mood}</h2>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-300">Confidence</p>
            <p className="font-display text-2xl font-extrabold text-violet-500 dark:text-violet-300">
              {Math.round((result.confidence || 0.75) * 100)}%
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-200">{moodMeta.tagline}</p>

        {result.biometrics && (
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-black/15 dark:bg-black/25 p-2.5">
              <span className="text-slate-500 dark:text-slate-400">Smile Activation</span>
              <p className="font-bold text-sm mt-0.5">{result.biometrics.smileIndex}%</p>
            </div>
            <div className="rounded-xl bg-black/15 dark:bg-black/25 p-2.5">
              <span className="text-slate-500 dark:text-slate-400">Brow Tension</span>
              <p className="font-bold text-sm mt-0.5">{result.biometrics.browTension}%</p>
            </div>
            <div className="rounded-xl bg-black/15 dark:bg-black/25 p-2.5">
              <span className="text-slate-500 dark:text-slate-400">Eye Engagement</span>
              <p className="font-bold text-sm mt-0.5">{result.biometrics.eyeEngagement}%</p>
            </div>
            <div className="rounded-xl bg-black/15 dark:bg-black/25 p-2.5">
              <span className="text-slate-500 dark:text-slate-400">Frames Sampled</span>
              <p className="font-bold text-sm mt-0.5">
                {result.biometrics.framesAnalyzed || 1} frame
                {(result.biometrics.framesAnalyzed || 1) > 1 ? 's' : ''}
              </p>
            </div>
          </div>
        )}

        {result.emotionScores && (
          <div className="space-y-2 pt-2 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              All Expression Probabilities
            </p>
            {Object.entries(result.emotionScores)
              .sort(([, a], [, b]) => b - a)
              .map(([label, score]) => {
                const pct = Math.round(score * 100);
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{label}</span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/20 dark:bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(4, pct)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        <div className="text-[11px] text-slate-600 dark:text-slate-300/90 space-y-1 pt-2 border-t border-white/10">
          <p>
            Engine: <span className="font-semibold">{result.modelUsed}</span>
          </p>
          {result.disclaimer && <p className="opacity-80">{result.disclaimer}</p>}
        </div>

        <div className="flex flex-wrap gap-2">
          {result.recommendations?.length > 0 && (
            <button type="button" onClick={onPlayMix} className="btn-primary text-xs">
              <Play className="h-3.5 w-3.5" /> Play {result.mood} Mix
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(`/recommendations?mood=${encodeURIComponent(result.mood)}`)}
            className="btn-secondary text-xs"
          >
            Open Recommendations
          </button>
          <button type="button" onClick={onRetake} className="btn-secondary text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Rescan
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-400">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold">Real-Time Expression Meter</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {liveAnalysis?.faceDetected
                ? `Live dominant: ${liveAnalysis.mood} (${Math.round((liveAnalysis.confidence || 0) * 100)}%)`
                : 'Look at the camera or upload a photo to begin'}
            </p>
          </div>
        </div>
        {activeMoodData && <span className="text-3xl">{activeMoodData.emoji}</span>}
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
        {(liveAnalysis?.emotionScores
          ? Object.entries(liveAnalysis.emotionScores).sort(([, a], [, b]) => b - a)
          : EMOTION_LABELS.map((l) => [l, 0])
        ).map(([label, score]) => {
          const pct = Math.round((score || 0) * 100);
          return (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{label}</span>
                <span className="text-slate-500 dark:text-slate-400 font-semibold">{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400 transition-all duration-150"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 rounded-2xl bg-slate-100 dark:bg-white/5 px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
        <Lock className="h-3.5 w-3.5 text-violet-400 shrink-0" />
        <span>
          Click <strong>Start 5-Frame AI Scan</strong> to lock your ensemble mood and generate personalized tracks.
        </span>
      </div>
    </div>
  );
}
