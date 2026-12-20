import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { pickVirtualDiscoveryTracks } from '../data/millionCatalog';

const PlayerContext = createContext(null);

export const SHUFFLE_MODES = [
  { id: 'off', label: 'Linear', description: 'Original queue order' },
  { id: 'smart', label: 'Smart Bag', description: 'Zero-repeat Fisher-Yates + artist/language spread' },
  { id: 'harmonic', label: 'Harmonic BPM', description: 'Smooth tempo & energy flow transitions' },
  { id: 'discovery', label: '100M+ Discovery', description: 'Endless cross-language mix from 100 Million+ songs' },
];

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

function buildShuffleOrder(queue, currentIndex, mode, activeMood) {
  const n = queue.length;
  if (n <= 1) return [];

  if (mode === 'off') {
    const linear = [];
    for (let offset = 1; offset < n; offset += 1) {
      linear.push((currentIndex + offset) % n);
    }
    return linear;
  }

  const remaining = [];
  for (let i = 0; i < n; i += 1) {
    if (i !== currentIndex) remaining.push(i);
  }

  if (mode === 'harmonic') {
    const ordered = [];
    const unused = new Set(remaining);
    let anchor = queue[currentIndex] || queue[0];
    while (unused.size > 0) {
      let bestIdx = null;
      let bestCost = Infinity;
      for (const idx of unused) {
        const cand = queue[idx];
        const bpmDiff = Math.abs((cand.tempo || 100) - (anchor?.tempo || 100)) / 35;
        const energyDiff = Math.abs((cand.energy ?? 0.5) - (anchor?.energy ?? 0.5)) * 1.6;
        const sameArtistPenalty = cand.artist && anchor?.artist && cand.artist === anchor.artist ? 0.85 : 0;
        const jitter = Math.random() * 0.25;
        const cost = bpmDiff + energyDiff + sameArtistPenalty + jitter;
        if (cost < bestCost) {
          bestCost = cost;
          bestIdx = idx;
        }
      }
      if (bestIdx === null) break;
      ordered.push(bestIdx);
      unused.delete(bestIdx);
      anchor = queue[bestIdx];
    }
    return ordered;
  }

  // Smart Fisher-Yates shuffle + anti-repeat artist/language spacing + mood resonance
  for (let i = remaining.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
  }

  const spaced = [];
  const pool = [...remaining];
  let prevSong = queue[currentIndex] || null;

  while (pool.length > 0) {
    // Score top window to avoid consecutive same artist/language
    const windowSize = Math.min(pool.length, 6);
    let chosenPos = 0;
    let bestScore = -999;

    for (let k = 0; k < windowSize; k += 1) {
      const cand = queue[pool[k]];
      let sc = 0;
      if (prevSong) {
        if (cand.artist !== prevSong.artist) sc += 4;
        if (cand.language !== prevSong.language) sc += 2.5;
      }
      if (activeMood && (cand.moodTags || []).includes(activeMood)) sc += 1.5;
      if (sc > bestScore) {
        bestScore = sc;
        chosenPos = k;
      }
    }

    const [pickedIdx] = pool.splice(chosenPos, 1);
    spaced.push(pickedIdx);
    prevSong = queue[pickedIdx];
  }

  return spaced;
}

export function PlayerProvider({ children }) {
  const { user, preferences, isAuthenticated } = useAuth();

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(75);
  const [muted, setMuted] = useState(false);
  const [shuffleMode, setShuffleModeState] = useState('smart'); // 'off' | 'smart' | 'harmonic' | 'discovery'
  const [shuffleOrder, setShuffleOrder] = useState([]);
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
  const playHistoryRef = useRef([]);

  const shuffle = shuffleMode !== 'off';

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
    (song, newQueue = null, options = {}) => {
      if (!song) return;
      let targetQueue = queue;
      let queueChanged = false;
      if (Array.isArray(newQueue) && newQueue.length > 0) {
        queueChanged = newQueue !== queue;
        targetQueue = newQueue;
        setQueue(newQueue);
      } else if (!queue.some((s) => s._id === song._id)) {
        queueChanged = true;
        targetQueue = [song, ...queue];
        setQueue(targetQueue);
      }

      const idx = targetQueue.findIndex((s) => s._id === song._id);
      const resolvedIdx = idx >= 0 ? idx : 0;

      if (!options.fromHistory && currentIndex >= 0 && currentIndex !== resolvedIdx) {
        playHistoryRef.current = [...playHistoryRef.current.slice(-40), currentIndex];
      }

      if (queueChanged) {
        setShuffleOrder(buildShuffleOrder(targetQueue, resolvedIdx, shuffleMode, user?.currentMood));
      } else {
        setShuffleOrder((prev) => {
          const filtered = prev.filter((i) => i !== resolvedIdx);
          return filtered.length > 0
            ? filtered
            : buildShuffleOrder(targetQueue, resolvedIdx, shuffleMode, user?.currentMood);
        });
      }

      setCurrentIndex(resolvedIdx);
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
    [
      currentIndex,
      muted,
      playbackMode,
      queue,
      recordListeningHistory,
      shuffleMode,
      startSynth,
      stopSynth,
      user?.currentMood,
      volume,
    ]
  );

  const reshuffleQueue = useCallback(
    (overrideMode = null) => {
      const mode = overrideMode || shuffleMode;
      if (mode === 'discovery' && queue.length > 0) {
        const fresh = pickVirtualDiscoveryTracks({
          mood: user?.currentMood || currentSong?.moodTags?.[0] || 'Neutral',
          preferredLanguages: preferences?.preferredLanguages || [],
          count: 6,
        }).filter((d) => !queue.some((q) => q._id === d._id));

        if (fresh.length > 0) {
          const expanded = [...queue, ...fresh];
          setQueue(expanded);
          setShuffleOrder(buildShuffleOrder(expanded, Math.max(0, currentIndex), mode, user?.currentMood));
          return;
        }
      }
      setShuffleOrder(buildShuffleOrder(queue, Math.max(0, currentIndex), mode, user?.currentMood));
    },
    [currentIndex, currentSong, preferences?.preferredLanguages, queue, shuffleMode, user?.currentMood]
  );

  const setShuffleMode = useCallback(
    (nextMode) => {
      setShuffleModeState(nextMode);
      reshuffleQueue(nextMode);
    },
    [reshuffleQueue]
  );

  const cycleShuffleMode = useCallback(() => {
    const idx = SHUFFLE_MODES.findIndex((m) => m.id === shuffleMode);
    const next = SHUFFLE_MODES[(idx + 1) % SHUFFLE_MODES.length].id;
    setShuffleMode(next);
    return next;
  }, [setShuffleMode, shuffleMode]);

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

    if (shuffleMode === 'off') {
      const nextIdx = (currentIndex + 1) % queue.length;
      playSong(queue[nextIdx], queue);
      return;
    }

    // Check remaining anti-repeat deck
    if (shuffleOrder.length > 0) {
      const nextIdx = shuffleOrder[0];
      if (queue[nextIdx]) {
        playSong(queue[nextIdx], queue);
        return;
      }
    }

    // Discovery mode: weave fresh tracks from the 100 Million+ catalog automatically!
    if (shuffleMode === 'discovery') {
      const discoveries = pickVirtualDiscoveryTracks({
        mood: user?.currentMood || currentSong?.moodTags?.[0] || 'Neutral',
        preferredLanguages: preferences?.preferredLanguages || [],
        count: 6,
      });
      if (discoveries.length > 0) {
        const merged = [...queue, ...discoveries];
        playSong(discoveries[0], merged);
        return;
      }
    }

    const freshDeck = buildShuffleOrder(queue, currentIndex, shuffleMode, user?.currentMood);
    const nextIdx = freshDeck.length > 0 ? freshDeck[0] : (currentIndex + 1) % queue.length;
    setShuffleOrder(freshDeck.slice(1));
    playSong(queue[nextIdx], queue);
  }, [
    currentIndex,
    currentSong,
    playSong,
    preferences?.preferredLanguages,
    queue,
    repeat,
    shuffleMode,
    shuffleOrder,
    user?.currentMood,
  ]);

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
    if (shuffleMode !== 'off' && playHistoryRef.current.length > 0) {
      const prevIdx = playHistoryRef.current.pop();
      if (queue[prevIdx]) {
        playSong(queue[prevIdx], queue, { fromHistory: true });
        return;
      }
    }
    const prevIdx = (currentIndex - 1 + queue.length) % queue.length;
    playSong(queue[prevIdx], queue, { fromHistory: true });
  }, [currentIndex, currentTime, playbackMode, playSong, queue, shuffleMode]);

  const upcomingQueue = useMemo(() => {
    if (!queue.length) return [];
    if (shuffleOrder.length > 0) {
      return shuffleOrder.map((idx) => queue[idx]).filter(Boolean);
    }
    const out = [];
    for (let offset = 1; offset < queue.length; offset += 1) {
      out.push(queue[(currentIndex + offset) % queue.length]);
    }
    return out;
  }, [currentIndex, queue, shuffleOrder]);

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

  useEffect(() => () => stopSynth(), [stopSynth]);

  const updateSongInQueue = useCallback((songId, patch) => {
    setQueue((prev) => prev.map((s) => (s._id === songId ? { ...s, ...patch } : s)));
    setCurrentSong((prev) => (prev && prev._id === songId ? { ...prev, ...patch } : prev));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        upcomingQueue,
        currentSong,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        volume,
        muted,
        shuffle,
        shuffleMode,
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
        setShuffleMode,
        cycleShuffleMode,
        reshuffleQueue,
        toggleShuffle: () => setShuffleMode(shuffleMode === 'off' ? 'smart' : 'off'),
        toggleRepeat: () => setRepeat((r) => !r),
        switchPlaybackMode,
        updateSongInQueue,
      }}
    >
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
