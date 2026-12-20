import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Download, Heart, ListPlus, Pause, Play, ThumbsDown, ThumbsUp, Music2 } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDuration } from '../constants/moods';
import { downloadSongOffline, isSongDownloaded } from '../utils/downloadUtils';
import AddToPlaylistModal from './AddToPlaylistModal';

export default function SongCard({ song, queueList, currentMood, onSongUpdated }) {
  const { currentSong, isPlaying, playSong, togglePlay, updateSongInQueue } = usePlayer();
  const { showToast } = useToast();
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [busyFav, setBusyFav] = useState(false);
  const [busyFeedback, setBusyFeedback] = useState(false);
  const [downloaded, setDownloaded] = useState(() => isSongDownloaded(song._id));

  const isThisPlaying = currentSong?._id === song._id && isPlaying;
  const isThisCurrent = currentSong?._id === song._id;

  const handlePlayClick = () => {
    if (isThisCurrent) {
      togglePlay();
    } else {
      playSong(song, queueList);
    }
  };

  const handleFavourite = async (e) => {
    e.stopPropagation();
    if (busyFav) return;
    setBusyFav(true);
    try {
      const { data } = await api.post(`/favourites/${song._id}`);
      const patch = { isFavourite: data.isFavourite };
      updateSongInQueue(song._id, patch);
      if (onSongUpdated) onSongUpdated(song._id, patch);
      showToast(data.message, 'success');
    } catch {
      showToast('Could not update favourites', 'error');
    } finally {
      setBusyFav(false);
    }
  };

  const handleFeedback = async (type) => {
    if (busyFeedback) return;
    setBusyFeedback(true);
    try {
      const { data } = await api.post('/recommendations/feedback', {
        songId: song._id,
        mood: currentMood || song.moodTags?.[0] || 'Neutral',
        feedback: type,
      });
      const patch = { userFeedback: data.feedback, likesCount: data.likesCount };
      updateSongInQueue(song._id, patch);
      if (onSongUpdated) onSongUpdated(song._id, patch);
      showToast(data.message, 'info');
    } catch {
      showToast('Failed to save feedback', 'error');
    } finally {
      setBusyFeedback(false);
    }
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    const filename = downloadSongOffline(song);
    if (filename) {
      setDownloaded(true);
      showToast(`Downloaded "${filename}"`, 'success');
    } else {
      showToast('Download failed', 'error');
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.18 }}
        className={`group glass-panel rounded-2xl p-3.5 flex flex-col gap-3 transition-all ${
          isThisCurrent ? 'ring-2 ring-violet-500 shadow-glow' : 'hover:border-violet-500/40'
        }`}
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-800">
          {song.coverUrl ? (
            <img
              src={song.coverUrl}
              alt={song.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-violet-700 to-blue-700">
              <Music2 className="h-10 w-10 text-white/70" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80" />

          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-medium text-white">
              {song.genre || song.genres?.[0] || 'Music'}
            </span>
            <span className="rounded-full bg-violet-600/80 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-medium text-white">
              {song.language}
            </span>
          </div>

          {typeof song.matchScore === 'number' && (
            <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              {Math.min(99, Math.round(song.matchScore))}% match
            </span>
          )}

          <button
            type="button"
            onClick={handlePlayClick}
            aria-label={isThisPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
            className="absolute bottom-2.5 right-2.5 h-11 w-11 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-violet-700/40 transition-transform hover:scale-105 active:scale-95"
          >
            {isThisPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>

          <span className="absolute bottom-2.5 left-2.5 text-[11px] font-medium text-white/90">
            {formatDuration(song.durationSeconds)}
          </span>
        </div>

        <div className="min-w-0">
          <h4 className="font-semibold text-sm truncate text-slate-900 dark:text-white">{song.title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{song.artist}</p>
          {song.matchReason && (
            <p className="text-[11px] text-violet-500 dark:text-cyan-300/90 truncate mt-0.5 font-medium">
              {song.matchReason}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 dark:border-white/10">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleFeedback('like')}
              title="Helpful recommendation"
              className={`p-1.5 rounded-lg transition-colors ${
                song.userFeedback === 'like'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-emerald-400 hover:bg-white/5'
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleFeedback('dislike')}
              title="Not my vibe"
              className={`p-1.5 rounded-lg transition-colors ${
                song.userFeedback === 'dislike'
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'text-slate-400 hover:text-rose-400 hover:bg-white/5'
              }`}
            >
              <ThumbsDown className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleFavourite}
              title={song.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              className={`p-1.5 rounded-lg transition-colors ${
                song.isFavourite
                  ? 'text-pink-500 bg-pink-500/15'
                  : 'text-slate-400 hover:text-pink-400 hover:bg-white/5'
              }`}
            >
              <Heart className={`h-4 w-4 ${song.isFavourite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleDownload}
              title={downloaded ? 'Downloaded offline (.wav) — click to download again' : 'Download song (.wav)'}
              className={`p-1.5 rounded-lg transition-colors ${
                downloaded
                  ? 'text-cyan-400 bg-cyan-500/15'
                  : 'text-slate-400 hover:text-cyan-400 hover:bg-white/5'
              }`}
              aria-label={`Download ${song.title}`}
            >
              {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setPlaylistModalOpen(true)}
              title="Add to playlist"
              className="p-1.5 rounded-lg text-slate-400 hover:text-violet-400 hover:bg-white/5 transition-colors"
            >
              <ListPlus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>

      <AddToPlaylistModal
        song={song}
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
      />
    </>
  );
}
