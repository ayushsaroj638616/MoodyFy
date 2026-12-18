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
};

export function getMoodProfile(mood) {
  return MOOD_PROFILE_MAP[mood] || MOOD_PROFILE_MAP.Neutral;
}

export function scoreSongForUser({ song, mood, user, likedSongIds = new Set(), feedbackMap = new Map() }) {
  const profile = getMoodProfile(mood);
  let score = 0;

  const songMoods = song.moodTags || [];
  score += songMoods.includes(mood) ? 35 : 8;

  const songGenres = song.genres || [];
  const genreOverlap = songGenres.filter((g) =>
    profile.genres.some((pg) => pg.toLowerCase() === g.toLowerCase())
  ).length;
  score += Math.min(25, genreOverlap * 12);

  const [minBpm, maxBpm] = profile.targetTempo;
  const tempo = song.tempo || 100;
  let tempoScore = 0;
  if (tempo >= minBpm && tempo <= maxBpm) tempoScore = 7;
  else {
    const dist = Math.min(Math.abs(tempo - minBpm), Math.abs(tempo - maxBpm));
    tempoScore = Math.max(0, 7 - dist / 10);
  }
  const energyDiff = Math.abs((song.energy ?? 0.5) - profile.targetEnergy);
  const valenceDiff = Math.abs((song.valence ?? 0.5) - profile.targetValence);
  score += tempoScore + Math.max(0, 7 * (1 - energyDiff)) + Math.max(0, 6 * (1 - valenceDiff));

  const preferredLangs = user?.preferences?.preferredLanguages || ['Hindi', 'English'];
  if (preferredLangs.includes(song.language)) score += 7;

  const favGenres = user?.preferences?.preferredGenres || [];
  if (songGenres.some((g) => favGenres.some((fg) => fg.toLowerCase() === g.toLowerCase()))) score += 5;

  score += ((song.popularity || 75) / 100) * 8;

  const songIdStr = song._id?.toString();
  if (songIdStr && likedSongIds.has(songIdStr)) score += 6;
  if (songIdStr && feedbackMap.has(songIdStr)) {
    const fb = feedbackMap.get(songIdStr);
    if (fb === 'like' || fb === 'up') score += 10;
    if (fb === 'dislike' || fb === 'down') score -= 28;
  }

  return Math.max(5, Math.min(99, Math.round(score)));
}
