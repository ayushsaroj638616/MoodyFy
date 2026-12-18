import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, BarChart3, Music, ThumbsUp, TrendingUp } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { getMoodMeta } from '../constants/moods';
import LoadingSpinner from '../components/LoadingSpinner';
import MoodBadge from '../components/MoodBadge';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    api
      .get('/analytics/mood')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {
        if (active) showToast('Failed to load mood analytics', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading) return <LoadingSpinner label="Crunching your mood analytics..." size="lg" />;
  if (!data) return null;

  const {
    summary,
    emotionDistribution,
    dailyMoodHistory,
    weeklyMoodTrends,
    monthlyMoodDistribution,
    recentMoodLogs,
    recommendationHistory,
  } = data;

  const commonMeta = getMoodMeta(summary.mostCommonMood);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Mood & Music Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Insights across your daily emotion scans, weekly mood trends, and listening activity.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Most Common Mood</span>
            <TrendingUp className="h-4 w-4 text-violet-400" />
          </div>
          <p className="font-display text-2xl font-extrabold pt-1">
            {commonMeta.emoji} {summary.mostCommonMood}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Mood Logs</span>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <p className="font-display text-2xl font-extrabold pt-1">{summary.totalMoodEntries}</p>
          <p className="text-[11px] text-slate-500">
            {summary.webcamCount} webcam · {summary.manualCount} manual
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Songs Streamed</span>
            <Music className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-display text-2xl font-extrabold pt-1">{summary.totalPlays}</p>
          <p className="text-[11px] text-slate-500">{summary.totalFavourites} favourites</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Recommendation Likes</span>
            <ThumbsUp className="h-4 w-4 text-pink-400" />
          </div>
          <p className="font-display text-2xl font-extrabold pt-1">{summary.feedbackLikes}</p>
          <p className="text-[11px] text-slate-500">{summary.feedbackDislikes} skipped/disliked</p>
        </div>
      </div>

      {/* Charts Row 1: Emotion Distribution Pie + Daily Mood History Bar */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-violet-400" /> Emotion Distribution
          </h2>
          {emotionDistribution.length === 0 ? (
            <p className="text-sm text-slate-500 py-16 text-center">
              Log a mood via webcam or manual cards to visualize your emotion distribution.
            </p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={emotionDistribution}
                    dataKey="count"
                    nameKey="mood"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {emotionDistribution.map((entry) => (
                      <Cell key={entry.mood} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Daily Mood History (Last 7 Days)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyMoodHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="shortDay" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="webcam" name="Webcam AI" stackId="a" fill="#8b5cf6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="manual" name="Manual Pick" stackId="a" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Weekly Trends Area + Monthly Distribution Bar */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Weekly Mood Trends</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyMoodTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="positive"
                  name="Uplifting / Focused"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.25}
                />
                <Area
                  type="monotone"
                  dataKey="reflective"
                  name="Calm / Reflective"
                  stroke="#06b6d4"
                  fill="#06b6d4"
                  fillOpacity={0.25}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Monthly Mood Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyMoodDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="Happy" fill="#f59e0b" />
                <Bar dataKey="Relaxed" fill="#14b8a6" />
                <Bar dataKey="Energetic" fill="#f97316" />
                <Bar dataKey="Focused" fill="#6366f1" />
                <Bar dataKey="Sad" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* History Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold">Recent Mood Logs</h3>
          {recentMoodLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No mood logs recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {recentMoodLogs.map((log) => (
                <div
                  key={log._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-white/10 px-3.5 py-2.5"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <MoodBadge mood={log.mood} size="sm" />
                      <span className="text-xs capitalize text-slate-500">{log.source}</span>
                    </div>
                    {log.note && <p className="text-xs text-slate-500 dark:text-slate-400">{log.note}</p>}
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      {Math.round((log.confidence || 1) * 100)}%
                    </p>
                    <p>{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold">Song Recommendation & Play History</h3>
          {recommendationHistory.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No song playback history yet.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {recommendationHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 dark:border-white/10 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.coverUrl}
                      alt={item.songTitle}
                      className="h-9 w-9 rounded-lg object-cover bg-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.songTitle}</p>
                      <p className="text-xs text-slate-500 truncate">{item.artist}</p>
                    </div>
                  </div>
                  <MoodBadge mood={item.moodAtPlay} size="sm" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
