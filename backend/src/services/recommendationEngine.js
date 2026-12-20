export const MOOD_PROFILE_MAP = {
  Happy: {
    genres: ['Pop', 'Dance', 'Bollywood'],
    targetTempo: [105, 136],
    targetEnergy: 0.85,
    targetValence: 0.9,
    description: 'Upbeat rhythms, vibrant melodies, and feel-good energy.',
    playlistTitle: 'Radiant Euphoria Mix',
    gradient: 'from-amber-400 via-orange-500 to-pink-500',
    color: '#f59e0b',
  },
  Sad: {
    genres: ['Acoustic', 'Emotional', 'Soft'],
    targetTempo: [62, 86],
    targetEnergy: 0.32,
    targetValence: 0.24,
    description: 'Gentle acoustics and soulful vocals to comfort and resonate.',
    playlistTitle: 'Rainy Window Acoustics',
    gradient: 'from-blue-600 via-indigo-700 to-slate-800',
    color: '#3b82f6',
  },
  Romantic: {
    genres: ['Romantic', 'Love Songs', 'Soft', 'Acoustic'],
    targetTempo: [78, 105],
    targetEnergy: 0.48,
    targetValence: 0.7,
    description: 'Warm, heartfelt love ballads and dreamy melodies.',
    playlistTitle: 'Starlight Serenade',
    gradient: 'from-rose-500 via-pink-600 to-purple-700',
    color: '#ec4899',
  },
  Angry: {
    genres: ['Calm', 'Meditation', 'Instrumental'],
    targetTempo: [58, 78],
    targetEnergy: 0.22,
    targetValence: 0.5,
    description: 'Grounding instrumentals and calming frequencies to restore balance.',
    playlistTitle: 'Deep Breath & Unwind',
    gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    color: '#ef4444',
  },
  Relaxed: {
    genres: ['Lo-fi', 'Ambient', 'Chill'],
    targetTempo: [70, 95],
    targetEnergy: 0.35,
    targetValence: 0.6,
    description: 'Laid-back lo-fi grooves and weightless ambient soundscapes.',
    playlistTitle: 'Cloud Nine Lo-Fi',
    gradient: 'from-teal-400 via-cyan-500 to-blue-600',
    color: '#14b8a6',
  },
  Energetic: {
    genres: ['EDM', 'Rock', 'Workout', 'Dance'],
    targetTempo: [120, 148],
    targetEnergy: 0.94,
    targetValence: 0.85,
    description: 'High-octane beats, driving basslines, and unstoppable momentum.',
    playlistTitle: 'Adrenaline Overdrive',
    gradient: 'from-fuchsia-500 via-purple-600 to-indigo-600',
    color: '#f97316',
  },
  Motivated: {
    genres: ['Workout', 'Rock', 'Pop', 'Bollywood'],
    targetTempo: [112, 140],
    targetEnergy: 0.88,
    targetValence: 0.8,
    description: 'Inspiring anthems engineered to power your next breakthrough.',
    playlistTitle: 'Unstoppable Anthem',
    gradient: 'from-violet-600 via-purple-600 to-blue-500',
    color: '#a855f7',
  },
  Focused: {
    genres: ['Classical', 'Instrumental', 'Lo-fi', 'Ambient'],
    targetTempo: [68, 108],
    targetEnergy: 0.38,
    targetValence: 0.54,
    description: 'Distraction-free instrumental clarity for deep work and study.',
    playlistTitle: 'Deep Flow State',
    gradient: 'from-indigo-500 via-blue-600 to-cyan-500',
    color: '#6366f1',
  },
  Neutral: {
    genres: ['Lo-fi', 'Chill', 'Pop', 'Soft'],
    targetTempo: [80, 105],
    targetEnergy: 0.5,
    targetValence: 0.62,
    description: 'Balanced everyday tracks to keep your vibe smooth and steady.',
    playlistTitle: 'Balanced Daily Flow',
    gradient: 'from-slate-600 via-indigo-600 to-purple-700',
    color: '#64748b',
  },
  Surprise: {
    genres: ['Pop', 'Dance', 'Instrumental', 'Chill'],
    targetTempo: [95, 130],
    targetEnergy: 0.72,
    targetValence: 0.76,
    description: 'Eclectic crossovers and vibrant tracks matching heightened curiosity.',
    playlistTitle: 'Electric Discovery',
    gradient: 'from-yellow-400 via-pink-500 to-purple-600',
    color: '#eab308',
  },
  Fear: {
    genres: ['Calm', 'Meditation', 'Acoustic', 'Ambient'],
    targetTempo: [60, 82],
    targetEnergy: 0.25,
    targetValence: 0.42,
    description: 'Reassuring, warm harmonies designed to soothe tension and anxiety.',
    playlistTitle: 'Safe Harbor Calm',
    gradient: 'from-cyan-600 via-blue-700 to-indigo-800',
    color: '#06b6d4',
  },
  Disgust: {
    genres: ['Lo-fi', 'Chill', 'Instrumental', 'Calm'],
    targetTempo: [72, 96],
    targetEnergy: 0.3,
    targetValence: 0.55,
    description: 'Clean, refreshing minimalist instrumentals to reset your headspace.',
    playlistTitle: 'Fresh Palette Reset',
    gradient: 'from-emerald-600 via-teal-700 to-slate-800',
    color: '#10b981',
  },
  Excited: {
    genres: ['Dance', 'EDM', 'Pop', 'Bollywood', 'Workout'],
    targetTempo: [122, 146],
    targetEnergy: 0.94,
    targetValence: 0.92,
    description: 'Euphoric drops, festival rhythms, and high-voltage celebration anthems.',
    playlistTitle: 'Euphoric Rush',
    gradient: 'from-fuchsia-500 via-amber-500 to-pink-500',
    color: '#d946ef',
  },
  Playful: {
    genres: ['Pop', 'Punjabi', 'Dance', 'Bollywood'],
    targetTempo: [108, 134],
    targetEnergy: 0.82,
    targetValence: 0.89,
    description: 'Cheeky grooves, infectious hooks, and feel-good upbeat vibes.',
    playlistTitle: 'Playful Spark',
    gradient: 'from-pink-500 via-orange-500 to-yellow-500',
    color: '#f43f5e',
  },
  Calm: {
    genres: ['Calm', 'Ambient', 'Meditation', 'Devotional', 'Soft'],
    targetTempo: [58, 82],
    targetEnergy: 0.22,
    targetValence: 0.58,
    description: 'Serene acoustics, peaceful chants, and tranquil breathing space.',
    playlistTitle: 'Serene Horizon',
    gradient: 'from-sky-500 via-cyan-600 to-teal-700',
    color: '#0ea5e9',
  },
  Thoughtful: {
    genres: ['Acoustic', 'Indie', 'Instrumental', 'Soft', 'Emotional'],
    targetTempo: [72, 98],
    targetEnergy: 0.36,
    targetValence: 0.44,
    description: 'Reflective melodies, soulful storytelling, and atmospheric depth.',
    playlistTitle: 'Midnight Reflections',
    gradient: 'from-indigo-500 via-slate-600 to-violet-700',
    color: '#818cf8',
  },
};

export const MOOD_NEIGHBORS = {
  Happy: ['Excited', 'Playful', 'Romantic'],
  Excited: ['Happy', 'Energetic', 'Motivated', 'Surprise'],
  Romantic: ['Happy', 'Playful', 'Relaxed', 'Calm'],
  Playful: ['Happy', 'Excited', 'Romantic', 'Surprise'],
  Relaxed: ['Calm', 'Neutral', 'Romantic'],
  Calm: ['Relaxed', 'Focused', 'Angry', 'Fear'],
  Focused: ['Calm', 'Thoughtful', 'Motivated', 'Relaxed'],
  Thoughtful: ['Focused', 'Sad', 'Relaxed', 'Calm'],
  Motivated: ['Energetic', 'Excited', 'Happy', 'Focused'],
  Surprise: ['Excited', 'Playful', 'Energetic', 'Happy'],
  Sad: ['Thoughtful', 'Calm', 'Fear', 'Romantic'],
  Angry: ['Calm', 'Relaxed', 'Focused', 'Motivated'],
  Fear: ['Calm', 'Relaxed', 'Sad'],
  Disgust: ['Calm', 'Relaxed', 'Focused'],
  Neutral: ['Relaxed', 'Calm', 'Focused'],
};

export function getMoodProfile(mood) {
  return MOOD_PROFILE_MAP[mood] || MOOD_PROFILE_MAP.Neutral;
}

export function getTimeWindowContext(hourOfDay = new Date().getHours()) {
  if (hourOfDay >= 5 && hourOfDay < 12) {
    return { label: 'Morning boost', preferredGenres: ['Acoustic', 'Devotional', 'Pop', 'Classical', 'Soft'] };
  }
  if (hourOfDay >= 12 && hourOfDay < 17) {
    return { label: 'Afternoon flow', preferredGenres: ['Pop', 'Lo-fi', 'Instrumental', 'Bollywood', 'Punjabi'] };
  }
  if (hourOfDay >= 17 && hourOfDay < 22) {
    return { label: 'Evening vibe', preferredGenres: ['Romantic', 'Bollywood', 'Dance', 'Punjabi', 'Haryanvi'] };
  }
  return { label: 'Late-night chill', preferredGenres: ['Lo-fi', 'Ambient', 'Chill', 'Emotional', 'Calm'] };
}

export function scoreSongForUser({
  song,
  mood,
  emotionScores = null,
  biometrics = null,
  hourOfDay = new Date().getHours(),
  user,
  likedSongIds = new Set(),
  feedbackMap = new Map(),
}) {
  const profile = getMoodProfile(mood);
  const songMoods = song.moodTags || [];
  const songGenres = song.genres || [];
  const neighbors = MOOD_NEIGHBORS[mood] || [];

  let score = 0;

  if (emotionScores && typeof emotionScores === 'object') {
    const topExpressions = Object.entries(emotionScores)
      .filter(([, val]) => Number(val) > 0.03)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);
    const totalTopWeight = topExpressions.reduce((sum, [, val]) => sum + Number(val), 0) || 1;
    let blended = 0;
    topExpressions.forEach(([exprLabel, rawWeight], idx) => {
      const w = Number(rawWeight) / totalTopWeight;
      const exprProfile = getMoodProfile(exprLabel);
      const exprNeighbors = MOOD_NEIGHBORS[exprLabel] || [];
      const directHit = songMoods.includes(exprLabel) ? 1 : songMoods.some((m) => exprNeighbors.includes(m)) ? 0.58 : 0.16;
      const gOverlap = songGenres.filter((g) =>
        exprProfile.genres.some((pg) => pg.toLowerCase() === g.toLowerCase())
      ).length;
      blended += (directHit * (idx === 0 ? 34 : 26) + Math.min(18, gOverlap * 9)) * w;
    });
    score += Math.min(54, blended);
  } else {
    if (songMoods.includes(mood)) score += 34;
    else if (songMoods.some((m) => neighbors.includes(m))) score += 21;
    else score += 7;

    const genreOverlap = songGenres.filter((g) =>
      profile.genres.some((pg) => pg.toLowerCase() === g.toLowerCase())
    ).length;
    score += Math.min(22, genreOverlap * 11);
  }

  const [minBpm, maxBpm] = profile.targetTempo;
  const centerBpm = (minBpm + maxBpm) / 2;
  const tempo = song.tempo || 100;
  const bpmSigma = Math.max(14, (maxBpm - minBpm) / 1.4);
  const tempoDist = tempo >= minBpm && tempo <= maxBpm ? 0 : Math.min(Math.abs(tempo - minBpm), Math.abs(tempo - maxBpm));
  const tempoScore =
    tempoDist === 0
      ? 9 - Math.abs(tempo - centerBpm) / (bpmSigma * 2.5)
      : 8.5 * Math.exp(-(tempoDist * tempoDist) / (2 * bpmSigma * bpmSigma));

  const targetEnergy =
    typeof biometrics?.arousal === 'number' ? profile.targetEnergy * 0.65 + biometrics.arousal * 0.35 : profile.targetEnergy;
  const targetValence =
    typeof biometrics?.valence === 'number' ? profile.targetValence * 0.65 + biometrics.valence * 0.35 : profile.targetValence;

  const energyDiff = Math.abs((song.energy ?? 0.5) - targetEnergy);
  const valenceDiff = Math.abs((song.valence ?? 0.5) - targetValence);
  score += tempoScore + Math.max(0, 8 * (1 - energyDiff)) + Math.max(0, 7 * (1 - valenceDiff));

  const preferredLangs = user?.preferences?.preferredLanguages || ['Hindi', 'English'];
  if (preferredLangs.includes(song.language)) score += 7;

  const favGenres = user?.preferences?.preferredGenres || [];
  if (songGenres.some((g) => favGenres.some((fg) => fg.toLowerCase() === g.toLowerCase()))) score += 5;

  const timeCtx = getTimeWindowContext(hourOfDay);
  if (songGenres.some((g) => timeCtx.preferredGenres.some((tg) => tg.toLowerCase() === g.toLowerCase()))) {
    score += 4;
  }

  score += ((song.popularity || 75) / 100) * 6;

  const songIdStr = song._id?.toString();
  if (songIdStr && likedSongIds.has(songIdStr)) score += 6;
  if (songIdStr && feedbackMap.has(songIdStr)) {
    const fb = feedbackMap.get(songIdStr);
    if (fb === 'like' || fb === 'up') score += 10;
    if (fb === 'dislike' || fb === 'down') score -= 32;
  }

  return Math.max(5, Math.min(99, Math.round(score)));
}

export function buildMatchReason({ song, mood, emotionScores = null, hourOfDay = new Date().getHours() }) {
  const parts = [];
  if (emotionScores && typeof emotionScores === 'object') {
    const topTwo = Object.entries(emotionScores)
      .filter(([, v]) => Number(v) >= 0.08)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([k]) => k);
    parts.push(topTwo.length > 1 ? `${topTwo.join(' + ')} blend` : `${mood} fit`);
  } else {
    parts.push(`${mood} fit`);
  }
  if (song?.tempo) parts.push(`${Math.round(song.tempo)} BPM`);
  const timeCtx = getTimeWindowContext(hourOfDay);
  if ((song?.genres || []).some((g) => timeCtx.preferredGenres.some((tg) => tg.toLowerCase() === g.toLowerCase()))) {
    parts.push(timeCtx.label);
  }
  return parts.join(' • ');
}
