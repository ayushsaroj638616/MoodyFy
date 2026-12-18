import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  Camera,
  Clock,
  Heart,
  ListMusic,
  Play,
  Smile,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { getMoodMeta } from '../constants/moods';
import MoodBadge from '../components/MoodBadge';
import SongCard from '../components/SongCard';
import LoadingSpinner from '../components/LoadingSpinner';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { playSong } = usePlayer();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [recentSongs, setRecentSongs] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [moodHistory, setMoodHistory] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [summary, setSummary] = useState(null);
  const [generatingPlaylist, setGeneratingPlaylist] = useState(false);

  const currentMood = user?.currentMood || 'Neutral';
  const moodMeta = getMoodMeta(currentMood);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      try {
        const [recRes, histRes, favRes, moodRes, plRes, analyticsRes] = await Promise.all([
          api.get(`/recommendations?mood=${encodeURIComponent(currentMood)}&limit=8`),
          api.get('/history?limit=6'),
          api.get('/favourites'),
          api.get('/moods/history?limit=6'),
          api.get('/playlists'),
          api.get('/analytics/mood'),
        ]);

        if (!active) return;
        setRecommendations(recRes.data.songs || []);
        setRecentSongs(histRes.data.songs || []);
        setFavourites(favRes.data.songs || []);
        setMoodHistory(moodRes.data.items || []);
        setPlaylists(plRes.data.playlists || []);
        setSummary(analyticsRes.data.summary || null);
      } catch {
        if (active) showToast('Failed to load some dashboard sections', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [currentMood, showToast]);

  const handleGenerateAiPlaylist = async () => {
    setGeneratingPlaylist(true);
    try {
      const { data } = await api.post('/recommendations/ai-playlist', { mood: currentMood });
      setPlaylists((prev) => [data.playlist, ...prev]);
      showToast(`Created AI playlist "${data.playlist.name}"!`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not generate AI playlist', 'error');
    } finally {
      setGeneratingPlaylist(false);
    }
  };

  const handleSongUpdate = (songId, patch) => {
    setRecommendations((prev) => prev.map((s) => (s._id === songId ? { ...s, ...patch } : s)));
    if (patch.isFavourite === false) {
      setFavourites((prev) => prev.filter((s) => s._id !== songId));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Personalizing your Moodify dashboard..." size="lg" />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome + Current Mood Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${moodMeta.gradient} relative overflow-hidden`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'Friend'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Your Current Vibe: {moodMeta.emoji} {currentMood}
              </h1>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
              {moodMeta.tagline}. Recommended genres: {moodMeta.genres.join(', ')}.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/detect" className="btn-primary">
              <Camera className="h-4 w-4" />
              Scan Face Mood
            </Link>
            <Link to="/moods" className="btn-secondary">
              <Smile className="h-4 w-4" />
              Pick Mood
            </Link>
            <button
              type="button"
              onClick={handleGenerateAiPlaylist}
              disabled={generatingPlaylist}
              className="btn-secondary"
            >
              <Sparkles className="h-4 w-4 text-violet-400" />
              {generatingPlaylist ? 'Generating...' : 'AI Mood Playlist'}
            </button>
          </div>
        </div>
      </motion.section>

      {/* KPI stats row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Most Frequent Mood</span>
            <TrendingUp className="h-4 w-4 text-violet-400" />
          </div>
          <p className="font-display text-xl font-bold pt-1">
            {getMoodMeta(summary?.mostCommonMood || currentMood).emoji}{' '}
            {summary?.mostCommonMood || currentMood}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Mood Check-ins</span>
            <Activity className="h-4 w-4 text-blue-400" />
          </div>
          <p className="font-display text-xl font-bold pt-1">{summary?.totalMoodEntries ?? 0}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Favourite Songs</span>
            <Heart className="h-4 w-4 text-pink-400" />
          </div>
          <p className="font-display text-xl font-bold pt-1">{favourites.length}</p>
        </div>

        <div className="glass-panel rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>My Playlists</span>
            <ListMusic className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-display text-xl font-bold pt-1">{playlists.length}</p>
        </div>
      </section>

      {/* Recommended songs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Recommended for Your Mood</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ranked by mood match, acoustic energy, language preferences & your feedback
            </p>
          </div>
          <Link to="/recommendations" className="text-xs font-semibold text-violet-500 hover:underline">
            Explore All →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.slice(0, 8).map((song) => (
            <SongCard
              key={song._id}
              song={song}
              queueList={recommendations}
              currentMood={currentMood}
              onSongUpdated={handleSongUpdate}
            />
          ))}
        </div>
      </section>

      {/* Recently Played + Mood History */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Clock className="h-4 w-4 text-violet-400" /> Recently Played
            </h3>
            <Link to="/player" className="text-xs font-semibold text-violet-500 hover:underline">
              Open Player
            </Link>
          </div>

          {recentSongs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              Play any recommended track above to start building your listening history.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentSongs.map((song) => (
                <div
                  key={song._id}
                  onClick={() => playSong(song, recentSongs)}
                  className="flex items-center justify-between gap-3 rounded-xl p-2.5 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="h-11 w-11 rounded-lg object-cover shrink-0 bg-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{song.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {song.artist} · {song.genre}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {song.moodAtPlay && <MoodBadge mood={song.moodAtPlay} size="sm" />}
                    <Play className="h-4 w-4 text-violet-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-400" /> Mood Detection History
            </h3>
            <Link to="/analytics" className="text-xs font-semibold text-violet-500 hover:underline">
              Full Analytics
            </Link>
          </div>

          {moodHistory.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No mood scans or check-ins yet. Scan via webcam or pick a mood!
            </p>
          ) : (
            <div className="space-y-2.5">
              {moodHistory.map((entry) => (
                <div
                  key={entry._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-white/10 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <MoodBadge mood={entry.mood} size="sm" />
                    <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {entry.source}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold">{Math.round((entry.confidence || 1) * 100)}%</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Favourites & Personalized Playlists */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-500" /> Favourite Songs
            </h3>
            <span className="text-xs text-slate-500">{favourites.length} saved</span>
          </div>
          {favourites.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Tap the heart icon on any song card to save your favourites here.
            </p>
          ) : (
            <div className="space-y-2">
              {favourites.slice(0, 5).map((song) => (
                <div
                  key={song._id}
                  onClick={() => playSong(song, favourites)}
                  className="flex items-center justify-between rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={song.coverUrl} alt={song.title} className="h-10 w-10 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{song.title}</p>
                      <p className="text-xs text-slate-500 truncate">{song.artist}</p>
                    </div>
                  </div>
                  <Play className="h-4 w-4 text-violet-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <ListMusic className="h-4 w-4 text-emerald-400" /> Personalized Playlists
            </h3>
            <Link to="/playlists" className="text-xs font-semibold text-violet-500 hover:underline">
              Manage Playlists
            </Link>
          </div>
          {playlists.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400 py-4 space-y-3">
              <p>Create a custom playlist or generate one automatically for your current mood.</p>
              <button onClick={handleGenerateAiPlaylist} className="btn-primary text-xs">
                <Sparkles className="h-3.5 w-3.5" /> Generate First AI Playlist
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {playlists.slice(0, 4).map((pl) => (
                <button
                  key={pl._id}
                  onClick={() => navigate('/playlists')}
                  className="text-left rounded-xl border border-slate-200 dark:border-white/10 p-3.5 hover:border-violet-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm truncate">{pl.name}</span>
                    {pl.isAiGenerated && (
                      <span className="text-[10px] rounded-full bg-violet-500/20 text-violet-400 px-2 py-0.5 font-semibold">
                        AI
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {(pl.songs || []).length} songs · {pl.moodTag}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
