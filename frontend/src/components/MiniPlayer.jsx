import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  Maximize2,
  Music2,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePlayer, SHUFFLE_MODES } from '../context/PlayerContext';
import { useToast } from '../context/ToastContext';
import { formatDuration } from '../constants/moods';
import { downloadSongOffline } from '../utils/downloadUtils';

export default function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    shuffleMode,
    playbackMode,
    togglePlay,
    playNext,
    playPrevious,
    cycleShuffleMode,
    seekTo,
    setVolume,
    toggleMute,
  } = usePlayer();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!currentSong) return null;

  const activeShuffleMeta = SHUFFLE_MODES.find((m) => m.id === shuffleMode) || SHUFFLE_MODES[0];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0b0d1c]/95 backdrop-blur-2xl px-4 py-2.5 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center gap-3 justify-between">
        <div
          onClick={() => navigate('/player')}
          className="flex items-center gap-3 min-w-0 w-full sm:w-1/4 cursor-pointer group"
        >
          <div className="h-11 w-11 rounded-xl overflow-hidden bg-slate-800 shrink-0 relative">
            {currentSong.coverUrl ? (
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-violet-700">
                <Music2 className="h-5 w-5 text-white" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate group-hover:text-violet-400 transition-colors">
              {currentSong.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {currentSong.artist} • {playbackMode === 'youtube' ? 'YouTube' : 'Synth Audio'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5 w-full sm:w-2/4 max-w-xl">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                const nextId = cycleShuffleMode();
                const meta = SHUFFLE_MODES.find((m) => m.id === nextId);
                showToast(`Shuffle: ${meta?.label || nextId}`, 'info');
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                shuffleMode !== 'off'
                  ? 'bg-violet-500/20 text-violet-400'
                  : 'text-slate-400 hover:text-violet-400'
              }`}
              title={`Smart Shuffle: ${activeShuffleMeta.description}`}
              aria-label="Cycle smart shuffle mode"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{activeShuffleMeta.label}</span>
            </button>
            <button
              type="button"
              onClick={playPrevious}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-violet-500 transition-colors"
              aria-label="Previous song"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="h-9 w-9 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={playNext}
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-violet-500 transition-colors"
              aria-label="Next song"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 w-full">
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400 w-9 text-right">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(1, duration || currentSong.durationSeconds || 210)}
              value={Math.min(currentTime, duration || 210)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="flex-1 h-1.5 accent-violet-500 cursor-pointer"
              aria-label="Song progress"
            />
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400 w-9">
              {formatDuration(duration || currentSong.durationSeconds)}
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-end gap-2.5 w-1/4">
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 text-slate-500 hover:text-violet-400"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 h-1.5 accent-violet-500 cursor-pointer"
            aria-label="Volume"
          />
          <button
            type="button"
            onClick={() => {
              const name = downloadSongOffline(currentSong);
              if (name) showToast(`Downloaded "${name}"`, 'success');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-500 dark:text-slate-300 hover:text-cyan-400"
            title="Download track (.wav)"
            aria-label="Download current song"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/player')}
            className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-500 dark:text-slate-300"
            title="Open Full Player"
            aria-label="Open full music player"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
