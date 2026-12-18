import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const PlayerContext = createContext(null);

const MOOD_CHORDS = {
  Happy: [261.63, 329.63, 392.0, 523.25],
  Sad: [220.0, 261.63, 329.63, 392.0],
  Romantic: [246.94, 311.13, 369.99, 493.88],
  Energetic: [293.66, 369.99, 440.0, 587.33],
  Relaxed: [196.0, 246.94, 293.66, 392.0],
  Angry: [174.61, 220.0, 261.63, 349.23],
  Motivated: [293.66, 369.99, 440.0, 587.33],
  Focused: [220.0, 277.18, 329.63, 440.0],
  Neutral: [220.0, 261.63, 329.63, 440.0],
};

export function PlayerProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(75);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [playbackMode, setPlaybackMode] = useState('youtube'); // 'youtube' | 'synth'
  const [ytReady, setYtReady] = useState(false);
  const [ytError, setYtError] = useState(false);

  const ytPlayerRef = useRef(null);
  const synthCtxRef = useRef(null);
  const synthGainRef = useRef(null);
  const synthIntervalRef = useRef(null);
  const progressTimerRef = useRef(null);
  const playNextRef = useRef(null);

  const stopSynth = useCallback(() => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (synthCtxRef.current) {
      try {
        synthCtxRef.current.close();
      } catch {
        // ignore close errors
      }
      synthCtxRef.current = null;
      synthGainRef.current = null;
    }
  }, []);

  const startSynth = useCallback(
    (song) => {
      stopSynth();
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = muted ? 0 : (volume / 100) * 0.14;
        master.connect(ctx.destination);
        synthCtxRef.current = ctx;
        synthGainRef.current = master;

        const moodKey = song?.moodTags?.[0] || 'Neutral';
        const notes = MOOD_CHORDS[moodKey] || MOOD_CHORDS.Neutral;
        let step = 0;

        const playPulse = () => {
          if (!synthCtxRef.current || synthCtxRef.current.state === 'closed') return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          osc.type = moodKey === 'Energetic' || moodKey === 'Motivated' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(notes[step % notes.length], now);
          noteGain.gain.setValueAtTime(0.001, now);
          noteGain.gain.exponentialRampToValueAtTime(0.6, now + 0.08);
          noteGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
          osc.connect(noteGain);
          noteGain.connect(master);
          osc.start(now);
          osc.stop(now + 1.2);
          step += 1;
        };

        playPulse();
        const beatMs = Math.max(450, Math.min(1200, Math.round((60 / (song?.tempo || 95)) * 1000)));
        synthIntervalRef.current = setInterval(playPulse, beatMs);
      } catch {
        // AudioContext blocked or unsupported
      }
    },
    [muted, stopSynth, volume]
  );

  // Initialize YouTube IFrame API once
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setYtReady(true);
      return;
    }
    const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(tag);
    }
    window.onYouTubeIframeAPIReady = () => {
      setYtReady(true);
    };
  }, []);

  useEffect(() => {
    if (!ytReady || ytPlayerRef.current) return;
    const hostEl = document.getElementById('moodify-yt-player');
    if (!hostEl) return;

    ytPlayerRef.current = new window.YT.Player('moodify-yt-player', {
      height: '200',
      width: '320',
      playerVars: {
        autoplay: 0,
        controls: 0,
        modestbranding: 1,
        rel: 0,
      },
      events: {
        onReady: (e) => {
          e.target.setVolume(volume);
        },
        onStateChange: (e) => {
          if (e.data === window.YT.PlayerState.ENDED) {
            if (playNextRef.current) playNextRef.current();
          } else if (e.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
            setYtError(false);
            const d = e.target.getDuration?.();
            if (d && d > 0) setDuration(d);
          } else if (e.data === window.YT.PlayerState.PAUSED) {
            setIsPlaying(false);
          }
        },
        onError: () => {
          // Fallback cleanly to built-in Web Audio mood preview if video embedding is blocked
          setYtError(true);
          setPlaybackMode('synth');
        },
      },
    });
  }, [ytReady, volume]);

  const recordListeningHistory = useCallback(
    async (song) => {
      if (!isAuthenticated || !song?._id) return;
      try {
        await api.post('/history', {
          songId: song._id,
          moodAtPlay: user?.currentMood || song.moodTags?.[0] || 'Neutral',
          durationPlayedSeconds: 30,
        });
      } catch {
        // Non-blocking telemetry
      }
    },
    [isAuthenticated, user?.currentMood]
  );

  const playSong = useCallback(
    (song, newQueue = null) => {
      if (!song) return;
      let targetQueue = queue;
      if (Array.isArray(newQueue) && newQueue.length > 0) {
        targetQueue = newQueue;
        setQueue(newQueue);
      } else if (!queue.some((s) => s._id === song._id)) {
        targetQueue = [song, ...queue];
        setQueue(targetQueue);
      }

      const idx = targetQueue.findIndex((s) => s._id === song._id);
      setCurrentIndex(idx >= 0 ? idx : 0);
      setCurrentSong(song);
      setCurrentTime(0);
      setDuration(song.durationSeconds || 210);
      setIsPlaying(true);
      setYtError(false);

      recordListeningHistory(song);

      if (song.youtubeId && ytPlayerRef.current?.loadVideoById && playbackMode === 'youtube') {
        stopSynth();
        try {
          ytPlayerRef.current.loadVideoById(song.youtubeId);
          ytPlayerRef.current.setVolume(muted ? 0 : volume);
        } catch {
          setPlaybackMode('synth');
          startSynth(song);
        }
      } else {
        setPlaybackMode('synth');
        startSynth(song);
      }
    },
    [muted, playbackMode, queue, recordListeningHistory, startSynth, stopSynth, volume]
  );

  const togglePlay = useCallback(() => {
    if (!currentSong) return;
    if (isPlaying) {
      setIsPlaying(false);
      if (playbackMode === 'youtube' && ytPlayerRef.current?.pauseVideo) {
        ytPlayerRef.current.pauseVideo();
      }
      stopSynth();
    } else {
      setIsPlaying(true);
      if (playbackMode === 'youtube' && currentSong.youtubeId && ytPlayerRef.current?.playVideo && !ytError) {
        ytPlayerRef.current.playVideo();
      } else {
        startSynth(currentSong);
      }
    }
  }, [currentSong, isPlaying, playbackMode, startSynth, stopSynth, ytError]);

  const playNext = useCallback(() => {
    if (!queue.length) return;
    if (repeat && currentSong) {
      playSong(currentSong, queue);
      return;
    }
    let nextIdx;
    if (shuffle && queue.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * queue.length);
      } while (nextIdx === currentIndex);
    } else {
      nextIdx = (currentIndex + 1) % queue.length;
    }
    playSong(queue[nextIdx], queue);
  }, [currentIndex, currentSong, playSong, queue, repeat, shuffle]);

  useEffect(() => {
    playNextRef.current = playNext;
  }, [playNext]);

  const playPrevious = useCallback(() => {
    if (!queue.length) return;
    if (currentTime > 4) {
      if (playbackMode === 'youtube' && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(0, true);
      }
      setCurrentTime(0);
      return;
    }
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    playSong(queue[prevIdx], queue);
  }, [currentIndex, currentTime, playbackMode, playSong, queue]);

  const seekTo = useCallback(
    (seconds) => {
      const clamped = Math.max(0, Math.min(seconds, duration || 210));
      setCurrentTime(clamped);
      if (playbackMode === 'youtube' && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(clamped, true);
      }
    },
    [duration, playbackMode]
  );

  const setVolume = useCallback(
    (val) => {
      const v = Math.max(0, Math.min(100, Number(val)));
      setVolumeState(v);
      if (v > 0 && muted) setMuted(false);
      if (ytPlayerRef.current?.setVolume) {
        ytPlayerRef.current.setVolume(v);
      }
      if (synthGainRef.current && synthCtxRef.current) {
        synthGainRef.current.gain.setValueAtTime((v / 100) * 0.14, synthCtxRef.current.currentTime);
      }
    },
    [muted]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (ytPlayerRef.current?.setVolume) {
        ytPlayerRef.current.setVolume(next ? 0 : volume);
      }
      if (synthGainRef.current && synthCtxRef.current) {
        synthGainRef.current.gain.setValueAtTime(
          next ? 0 : (volume / 100) * 0.14,
          synthCtxRef.current.currentTime
        );
      }
      return next;
    });
  }, [volume]);

  const switchPlaybackMode = useCallback(
    (mode) => {
      setPlaybackMode(mode);
      if (!currentSong) return;
      if (mode === 'synth') {
        if (ytPlayerRef.current?.pauseVideo) ytPlayerRef.current.pauseVideo();
        if (isPlaying) startSynth(currentSong);
      } else if (currentSong.youtubeId && ytPlayerRef.current?.loadVideoById) {
        stopSynth();
        ytPlayerRef.current.loadVideoById(currentSong.youtubeId);
        if (!isPlaying) ytPlayerRef.current.pauseVideo();
      }
    },
    [currentSong, isPlaying, startSynth, stopSynth]
  );

  // Sync YouTube playback fallback to synth if YT errors while playing
  useEffect(() => {
    if (ytError && isPlaying && currentSong) {
      startSynth(currentSong);
    }
  }, [ytError, isPlaying, currentSong, startSynth]);

  // Progress ticker
  useEffect(() => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    if (!isPlaying || !currentSong) return undefined;

    progressTimerRef.current = setInterval(() => {
      if (playbackMode === 'youtube' && !ytError && ytPlayerRef.current?.getCurrentTime) {
        const t = ytPlayerRef.current.getCurrentTime();
        const d = ytPlayerRef.current.getDuration?.();
        if (typeof t === 'number' && !Number.isNaN(t)) setCurrentTime(t);
        if (typeof d === 'number' && d > 0) setDuration(d);
      } else {
        setCurrentTime((prev) => {
          const maxDur = duration || currentSong.durationSeconds || 210;
          if (prev + 1 >= maxDur) {
            if (playNextRef.current) playNextRef.current();
            return 0;
          }
          return prev + 1;
        });
      }
    }, 1000);

    return () => clearInterval(progressTimerRef.current);
  }, [isPlaying, currentSong, playbackMode, ytError, duration]);

  // Cleanup on unmount
  useEffect(() => () => stopSynth(), [stopSynth]);

  const updateSongInQueue = useCallback((songId, patch) => {
    setQueue((prev) => prev.map((s) => (s._id === songId ? { ...s, ...patch } : s)));
    setCurrentSong((prev) => (prev && prev._id === songId ? { ...prev, ...patch } : prev));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentSong,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        muted,
        shuffle,
        repeat,
        playbackMode,
        ytError,
        setQueue,
        playSong,
        togglePlay,
        playNext,
        playPrevious,
        seekTo,
        setVolume,
        toggleMute,
        toggleShuffle: () => setShuffle((s) => !s),
        toggleRepeat: () => setRepeat((r) => !r),
        switchPlaybackMode,
        updateSongInQueue,
      }}
    >
      {/* Hidden persistent YouTube IFrame container */}
      <div className="fixed -left-[9999px] -top-[9999px] w-80 h-52 pointer-events-none opacity-0" aria-hidden="true">
        <div id="moodify-yt-player" />
      </div>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
