import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, RefreshCw, Sparkles } from 'lucide-react';
import { getMoodMeta } from '../constants/moods';

export default function BiometricResultPanel({
  result,
  moodMeta,
  liveAnalysis,
  activeMoodData,
  onPlayMix,
  onRetake,
}) {
  const navigate = useNavigate();

  const scoresSource = result?.emotionScores || liveAnalysis?.emotionScores || null;
  const secondaryEmotions = scoresSource
    ? Object.entries(scoresSource)
        .filter(([label]) => label !== (result?.mood || liveAnalysis?.mood))
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .filter(([, score]) => score >= 0.04)
    : [];

  if (result && moodMeta) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel rounded-3xl p-6 bg-gradient-to-br ${moodMeta.gradient} border ${moodMeta.border} space-y-5`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="text-5xl">{moodMeta.emoji}</span>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-300">
                Detected Emotion
              </p>
              <h2 className="font-display text-3xl font-extrabold">{result.mood}</h2>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-300">Match</p>
            <p className="font-display text-2xl font-extrabold text-violet-500 dark:text-violet-300">
              {Math.round((result.confidence || 0.78) * 100)}%
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-200">{moodMeta.tagline}</p>

        {secondaryEmotions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {secondaryEmotions.map(([label, score]) => {
              const meta = getMoodMeta(label);
              return (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 rounded-full bg-black/15 dark:bg-white/10 px-2.5 py-1 text-xs font-medium"
                >
                  <span>{meta.emoji}</span>
                  <span>{label}</span>
                  <span className="opacity-75">{Math.round(score * 100)}%</span>
                </span>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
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
            Explore Tracks
          </button>
          <button type="button" onClick={onRetake} className="btn-secondary text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Retake
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-violet-500/15 flex items-center justify-center text-2xl">
            {activeMoodData?.emoji || <Sparkles className="h-5 w-5 text-violet-400" />}
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live Expression</p>
            <h3 className="font-display text-xl font-bold">
              {liveAnalysis?.faceDetected
                ? `${liveAnalysis.mood} (${Math.round((liveAnalysis.confidence || 0) * 100)}%)`
                : 'Ready to Scan'}
            </h3>
          </div>
        </div>
      </div>

      {secondaryEmotions.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Top Blended Expressions</p>
          <div className="flex flex-wrap gap-1.5">
            {secondaryEmotions.map(([label, score]) => {
              const meta = getMoodMeta(label);
              return (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-2.5 py-1 text-xs font-medium"
                >
                  <span>{meta.emoji}</span>
                  <span>{label}</span>
                  <span className="text-slate-400">{Math.round(score * 100)}%</span>
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Position your face in the frame or upload a portrait photo to detect your expression and curate matching music.
        </p>
      )}
    </div>
  );
}
