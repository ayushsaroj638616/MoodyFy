import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Disc3,
  Download,
  Heart,
  ListMusic,
  ListPlus,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCw,
  Shuffle,
  SkipBack,
  SkipForward,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  Youtube,
  Waves,
} from 'lucide-react';
import { usePlayer, SHUFFLE_MODES } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDuration } from '../constants/moods';
import { downloadPlaylistBundle, downloadSongOffline } from '../utils/downloadUtils';
import AddToPlaylistModal from '../components/AddToPlaylistModal';
import MoodBadge from '../components/MoodBadge';

export default function MusicPlayerPage() {
  const {
    queue,
    upcomingQueue,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    shuffle,
    shuffleMode,
    repeat,
    playbackMode,
    playSong,
    togglePlay,
    playNext,
    playPrevious,
    seekTo,
    setVolume,
    toggleMute,
    setShuffleMode,
    reshuffleQueue,
    toggleRepeat,
    switchPlaybackMode,
    updateSongInQueue,
  } = usePlayer();

  const { user } = useAuth();
  const { showToast } = useToast();
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);

  // Auto-load recommendations into queue if player opened directly with empty queue
  useEffect(() => {
    if (queue.length > 0) return;
    api
      .get(`/recommendations?mood=${encodeURIComponent(user?.currentMood || 'Neutral')}&limit=10`)
      .then((res) => {
        const tracks = res.data.songs || [];
        if (tracks.length > 0 && !currentSong) {
          playSong(tracks[0], tracks);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleFavourite = async () => {
    if (!currentSong) return;
    try {
      const { data } = await api.post(`/favourites/${currentSong._id}`);
      updateSongInQueue(currentSong._id, { isFavourite: data.isFavourite });
      showToast(data.message, 'success');
    } catch {
      showToast('Failed to update favourites', 'error');
    }
  };

  const handleFeedback = async (type) => {
    if (!currentSong) return;
    try {
      const { data } = await api.post('/recommendations/feedback', {
        songId: currentSong._id,
        mood: user?.currentMood || currentSong.moodTags?.[0] || 'Neutral',
        feedback: type,
      });
      updateSongInQueue(currentSong._id, { userFeedback: data.feedback, likesCount: data.likesCount });
      showToast(data.message, 'info');
    } catch {
      showToast('Could not submit feedback', 'error');
    }
  };

  if (!currentSong) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center space-y-4">
        <Disc3 className="h-14 w-14 mx-auto text-violet-400 animate-spin" style={{ animationDuration: '6s' }} />
        <h2 className="font-display text-2xl font-bold">No Track Loaded</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Choose a mood or browse recommendations to start playing music.
        </p>
        <Link to="/recommendations" className="btn-primary">
          Discover Songs
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Main Immersive Player */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MoodBadge mood={currentSong.moodTags?.[0] || user?.currentMood || 'Neutral'} size="sm" />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {currentSong.genre} · {currentSong.language} · {currentSong.tempo} BPM
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/15 p-1 text-xs">
            <button
              type="button"
              onClick={() => switchPlaybackMode('youtube')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition-colors ${
                playbackMode === 'youtube' ? 'bg-violet-600 text-white' : 'text-slate-500'
              }`}
            >
              <Youtube className="h-3.5 w-3.5" /> YouTube
            </button>
            <button
              type="button"
              onClick={() => switchPlaybackMode('synth')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition-colors ${
                playbackMode === 'synth' ? 'bg-violet-600 text-white' : 'text-slate-500'
              }`}
            >
              <Waves className="h-3.5 w-3.5" /> Ambient Synth
            </button>
          </div>
        </div>

        {/* Artwork / Visualizer */}
        <div className="flex flex-col items-center text-center space-y-5 py-2">
          <motion.div
            animate={{ rotate: isPlaying ? 360 : 0 }}
            transition={{ repeat: isPlaying ? Infinity : 0, duration: 18, ease: 'linear' }}
            className="relative h-56 w-56 sm:h-64 sm:w-64 rounded-full p-2 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-blue-600 shadow-glow"
          >
            <div className="h-full w-full rounded-full overflow-hidden bg-slate-900 relative">
              {currentSong.coverUrl ? (
                <img
                  src={currentSong.coverUrl}
                  alt={currentSong.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Music2 className="h-16 w-16 text-violet-400" />
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-10 w-10 rounded-full bg-[#070812] border-4 border-white/20" />
              </div>
            </div>
          </motion.div>

          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">{currentSong.title}</h1>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
              {currentSong.artist} {currentSong.album ? `· ${currentSong.album}` : ''}
            </p>
          </div>
        </div>

        {/* Progress Seek Bar */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={Math.max(1, duration || currentSong.durationSeconds || 210)}
            value={Math.min(currentTime, duration || 210)}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="w-full h-2 accent-violet-500 cursor-pointer"
            aria-label="Seek track"
          />
          <div className="flex justify-between text-xs tabular-nums text-slate-500 dark:text-slate-400">
            <span>{formatDuration(currentTime)}</span>
            <span>{formatDuration(duration || currentSong.durationSeconds)}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => setShuffleMode(shuffleMode === 'off' ? 'smart' : 'off')}
            className={`p-2 rounded-xl transition-colors ${
              shuffle ? 'text-violet-500 bg-violet-500/15' : 'text-slate-400 hover:text-white'
            }`}
            title={`Smart Shuffle: ${SHUFFLE_MODES.find((m) => m.id === shuffleMode)?.label || 'Smart'}`}
          >
            <Shuffle className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={playPrevious}
            className="p-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-white/10"
            title="Previous"
          >
            <SkipBack className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            className="h-14 w-14 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 text-white flex items-center justify-center shadow-xl shadow-violet-600/35 hover:scale-105 active:scale-95 transition-transform"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={playNext}
            className="p-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-white/10"
            title="Next"
          >
            <SkipForward className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={toggleRepeat}
            className={`p-2 rounded-xl transition-colors ${
              repeat ? 'text-violet-500 bg-violet-500/15' : 'text-slate-400 hover:text-white'
            }`}
            title="Repeat current song"
          >
            <Repeat className="h-5 w-5" />
          </button>
        </div>

        {/* Smart Shuffle Engine Selector */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
              <Shuffle className="h-3.5 w-3.5 text-violet-400" /> Advanced Shuffle Engine
            </span>
            <button
              type="button"
              onClick={() => {
                reshuffleQueue();
                showToast('Queue deck re-shuffled!', 'info');
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-400 hover:text-violet-300"
            >
              <RotateCw className="h-3 w-3" /> Re-Shuffle Deck
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SHUFFLE_MODES.map((m) => {
              const active = shuffleMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setShuffleMode(m.id);
                    showToast(`Shuffle Mode: ${m.label} — ${m.description}`, 'info');
                  }}
                  title={m.description}
                  className={`rounded-xl px-2.5 py-2 text-left border transition-all ${
                    active
                      ? 'border-violet-500 bg-violet-600/20 text-white shadow-sm'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <p className="text-xs font-bold truncate">{m.label}</p>
                  <p className="text-[10px] opacity-75 truncate">{m.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions + Volume */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFavourite}
              className={`btn-secondary px-3 py-2 text-xs ${
                currentSong.isFavourite ? 'border-pink-500/50 text-pink-500 bg-pink-500/10' : ''
              }`}
            >
              <Heart className={`h-4 w-4 ${currentSong.isFavourite ? 'fill-current' : ''}`} />
              {currentSong.isFavourite ? 'Favourited' : 'Favourite'}
            </button>

            <button
              type="button"
              onClick={() => {
                const name = downloadSongOffline(currentSong);
                if (name) showToast(`Downloaded "${name}"`, 'success');
              }}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Download className="h-4 w-4 text-cyan-400" /> Download Song (.wav)
            </button>

            <button
              type="button"
              onClick={() => setPlaylistModalOpen(true)}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <ListPlus className="h-4 w-4" /> Add to Playlist
            </button>

            <button
              type="button"
              onClick={() => handleFeedback('like')}
              className={`p-2 rounded-xl border border-slate-200 dark:border-white/10 ${
                currentSong.userFeedback === 'like' ? 'text-emerald-400 bg-emerald-500/15' : 'text-slate-400'
              }`}
              title="Like recommendation"
            >
              <ThumbsUp className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleFeedback('dislike')}
              className={`p-2 rounded-xl border border-slate-200 dark:border-white/10 ${
                currentSong.userFeedback === 'dislike' ? 'text-rose-400 bg-rose-500/15' : 'text-slate-400'
              }`}
              title="Dislike recommendation"
            >
              <ThumbsDown className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleMute} className="text-slate-400 hover:text-violet-400" aria-label="Toggle mute">
              {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-28 h-1.5 accent-violet-500 cursor-pointer"
              aria-label="Volume control"
            />
          </div>
        </div>
      </div>

      {/* Queue Sidebar */}
      <div className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">
              {shuffle ? 'Shuffled Play Order' : 'Up Next Queue'} ({upcomingQueue.length + 1})
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {SHUFFLE_MODES.find((m) => m.id === shuffleMode)?.description}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const name = downloadPlaylistBundle(
                  { name: `${user?.currentMood || 'Moodify'} Queue Mix`, moodTag: user?.currentMood || 'Mixed', songs: queue },
                  'm3u'
                );
                if (name) showToast(`Downloaded playlist "${name}"`, 'success');
              }}
              className="btn-secondary px-2.5 py-1.5 text-xs"
              title="Download queue as .m3u playlist"
            >
              <ListMusic className="h-3.5 w-3.5 text-cyan-400" /> Save .m3u
            </button>
            <Link to="/recommendations" className="text-xs font-semibold text-violet-500 hover:underline">
              + Add More
            </Link>
          </div>
        </div>

        <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {[currentSong, ...upcomingQueue].map((song, idx) => {
            const active = song._id === currentSong._id && idx === 0;
            return (
              <div
                key={`${song._id}-${idx}`}
                onClick={() => playSong(song, queue)}
                className={`flex items-center justify-between gap-3 rounded-xl p-2.5 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/25 to-blue-600/20 border border-violet-500/40'
                    : 'hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs tabular-nums text-slate-400 w-5">{idx + 1}</span>
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="h-10 w-10 rounded-lg object-cover shrink-0 bg-slate-800"
                  />
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold truncate ${active ? 'text-violet-400' : ''}`}>
                      {song.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{song.artist}</p>
                  </div>
                </div>
                <span className="text-xs tabular-nums text-slate-400 shrink-0">
                  {formatDuration(song.durationSeconds)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <AddToPlaylistModal
        song={currentSong}
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
      />
    </div>
  );
}
