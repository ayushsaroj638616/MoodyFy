import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Camera,
  Disc3,
  Lock,
  Moon,
  Music,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MANUAL_MOOD_CARDS } from '../constants/moods';

const FEATURES = [
  {
    icon: Camera,
    title: 'AI Facial Expression Scan',
    desc: 'Capture a webcam frame only when you choose. DeepFace & OpenCV estimate your expression with confidence scores.',
  },
  {
    icon: Smile,
    title: '8 Manual Mood Cards',
    desc: 'Skip the camera anytime. Pick Happy, Sad, Romantic, Energetic, Relaxed, Angry, Motivated, or Focused.',
  },
  {
    icon: Sparkles,
    title: 'Intelligent Music Engine',
    desc: 'Maps mood, tempo, energy, language (Hindi, English, Punjabi, Haryanvi, Marathi, Devotional, Regional, Instrumental) and your feedback across 100 Million+ (100,010,850+) tracks.',
  },
  {
    icon: Disc3,
    title: 'Interactive Music Player',
    desc: 'Play, pause, seek, control volume, save favourites, and build custom or AI-generated playlists.',
  },
  {
    icon: BarChart3,
    title: 'Mood Analytics & Trends',
    desc: 'Visualize daily mood logs, weekly emotional trends, and monthly distribution with interactive charts.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy-First Architecture',
    desc: 'Webcam frames are processed in memory and discarded by default. Delete your mood history with one click.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070812] [.snowy_&]:bg-transparent text-slate-900 dark:text-slate-100 relative overflow-hidden">
      {/* Ambient gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <Music className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-2xl font-extrabold gradient-text">Moodify</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 [.snowy_&]:border-sky-300/30 [.snowy_&]:bg-sky-400/10 hover:bg-white/10 transition-colors text-xs font-semibold"
            aria-label="Toggle theme"
          >
            {theme === 'snowy' ? (
              <>
                <span className="text-sky-300">❄️</span>
                <span className="hidden sm:inline text-sky-100">Snowy</span>
              </>
            ) : theme === 'dark' ? (
              <Moon className="h-4 w-4 text-violet-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>
          <Link to="/detect" className="btn-secondary">
            <Camera className="h-4 w-4" />
            AI Face Scan
          </Link>
          <Link to="/dashboard" className="btn-primary">
            Open Studio <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-20 lg:pt-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Emotion Estimation & Music Curation
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
              Music That Adapts to <span className="gradient-text">How You Feel</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Moodify combines real-time facial expression estimation with an intelligent multi-factor recommendation
              engine. Scan your expression via webcam or pick a mood manually to unlock 100 Million+ (100,010,850+) tracks
              across Hindi, English, Punjabi, Haryanvi, Marathi, Devotional, Regional, and Instrumental soundtracks.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link to="/detect" className="btn-primary px-6 py-3 text-base">
                <Camera className="h-5 w-5" />
                Launch AI Face Scanner
              </Link>
              <Link to="/moods" className="btn-secondary px-6 py-3 text-base">
                <Smile className="h-5 w-5" />
                Select Mood Manually
              </Link>
              <Link to="/recommendations" className="btn-secondary px-6 py-3 text-base">
                <Music className="h-5 w-5" />
                Browse 100M+ Songs
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-emerald-500" /> Images discarded by default
              </span>
              <span className="flex items-center gap-1.5">
                <Disc3 className="h-4 w-4 text-violet-400" /> Built-in Player & Playlists
              </span>
            </div>
          </motion.div>

          {/* Interactive mood preview card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="glass-panel rounded-3xl p-6 space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-violet-400 font-semibold">
                    Live Mood-to-Music Matrix
                  </p>
                  <h3 className="font-display text-xl font-bold mt-0.5">8 Core Mood Profiles</h3>
                </div>
                <span className="h-10 w-10 rounded-full bg-violet-500/20 flex items-center justify-center text-lg">
                  🎧
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {MANUAL_MOOD_CARDS.map((m) => (
                  <div
                    key={m.key}
                    className={`rounded-xl border ${m.border} bg-gradient-to-br ${m.gradient} p-3 transition-transform hover:scale-[1.02]`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{m.emoji}</span>
                      <span className="text-sm font-bold">{m.key}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 truncate">
                      {m.genres.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-3xl font-extrabold">Engineered for Emotion & Sound</h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
            A three-tier architecture uniting React, Express/MongoDB, and a Python DeepFace + OpenCV microservice.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-panel rounded-2xl p-6 space-y-3 hover:border-violet-500/40 transition-colors">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-600/25 to-blue-600/25 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold">{title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
