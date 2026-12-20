export const MANUAL_MOOD_CARDS = [
  {
    key: 'Happy',
    emoji: '😄',
    tagline: 'Upbeat, joyful & feel-good rhythms',
    genres: ['Pop', 'Dance', 'Bollywood'],
    gradient: 'from-amber-500/25 via-yellow-500/15 to-orange-500/20',
    border: 'border-amber-400/40',
    accent: '#f59e0b',
  },
  {
    key: 'Sad',
    emoji: '😢',
    tagline: 'Soulful acoustic & gentle emotional melodies',
    genres: ['Acoustic', 'Emotional', 'Soft'],
    gradient: 'from-blue-500/25 via-indigo-500/15 to-cyan-500/20',
    border: 'border-blue-400/40',
    accent: '#3b82f6',
  },
  {
    key: 'Romantic',
    emoji: '😍',
    tagline: 'Warm love songs & heartfelt harmonies',
    genres: ['Romantic', 'Love Songs', 'Soft Pop'],
    gradient: 'from-pink-500/25 via-rose-500/15 to-fuchsia-500/20',
    border: 'border-pink-400/40',
    accent: '#ec4899',
  },
  {
    key: 'Energetic',
    emoji: '⚡',
    tagline: 'High-octane beats to fuel your momentum',
    genres: ['EDM', 'Rock', 'Workout'],
    gradient: 'from-orange-500/25 via-red-500/15 to-amber-500/20',
    border: 'border-orange-400/40',
    accent: '#f97316',
  },
  {
    key: 'Relaxed',
    emoji: '😌',
    tagline: 'Dreamy lo-fi, ambient & chill soundscapes',
    genres: ['Lo-fi', 'Ambient', 'Chill'],
    gradient: 'from-teal-500/25 via-emerald-500/15 to-cyan-500/20',
    border: 'border-teal-400/40',
    accent: '#14b8a6',
  },
  {
    key: 'Angry',
    emoji: '😤',
    tagline: 'Calming meditation & soothing instrumental balance',
    genres: ['Calm', 'Meditation', 'Instrumental'],
    gradient: 'from-rose-500/25 via-red-500/15 to-purple-500/20',
    border: 'border-rose-400/40',
    accent: '#ef4444',
  },
  {
    key: 'Motivated',
    emoji: '🔥',
    tagline: 'Empowering anthems & unstoppable drive',
    genres: ['Workout', 'Hip-Hop', 'Inspirational'],
    gradient: 'from-yellow-500/25 via-orange-500/15 to-violet-500/20',
    border: 'border-yellow-400/40',
    accent: '#eab308',
  },
  {
    key: 'Focused',
    emoji: '🎯',
    tagline: 'Deep concentration classical, instrumental & lo-fi',
    genres: ['Classical', 'Instrumental', 'Lo-fi'],
    gradient: 'from-indigo-500/25 via-violet-500/15 to-blue-500/20',
    border: 'border-indigo-400/40',
    accent: '#6366f1',
  },
];

export const ALL_MOOD_META = {
  ...Object.fromEntries(MANUAL_MOOD_CARDS.map((m) => [m.key, m])),
  Neutral: {
    key: 'Neutral',
    emoji: '😐',
    tagline: 'Balanced indie, chill & easy-listening grooves',
    genres: ['Indie', 'Chill', 'Pop'],
    gradient: 'from-violet-500/25 via-purple-500/15 to-slate-500/20',
    border: 'border-violet-400/40',
    accent: '#8b5cf6',
  },
  Surprise: {
    key: 'Surprise',
    emoji: '😲',
    tagline: 'Fresh electronic, upbeat & vibrant discoveries',
    genres: ['Electronic', 'Pop', 'Indie'],
    gradient: 'from-purple-500/25 via-fuchsia-500/15 to-pink-500/20',
    border: 'border-purple-400/40',
    accent: '#a855f7',
  },
  Fear: {
    key: 'Fear',
    emoji: '😨',
    tagline: 'Grounding acoustic, warm ambient & gentle reassurance',
    genres: ['Ambient', 'Calm', 'Acoustic'],
    gradient: 'from-cyan-500/25 via-sky-500/15 to-teal-500/20',
    border: 'border-cyan-400/40',
    accent: '#06b6d4',
  },
  Disgust: {
    key: 'Disgust',
    emoji: '😖',
    tagline: 'Cleansing indie, acoustic & refreshing instrumentals',
    genres: ['Indie', 'Instrumental', 'Chill'],
    gradient: 'from-emerald-500/25 via-teal-500/15 to-blue-500/20',
    border: 'border-emerald-400/40',
    accent: '#10b981',
  },
  Excited: {
    key: 'Excited',
    emoji: '🤩',
    tagline: 'Euphoric drops, festival anthems & high-voltage rhythms',
    genres: ['Dance', 'EDM', 'Pop'],
    gradient: 'from-fuchsia-500/25 via-amber-500/15 to-pink-500/20',
    border: 'border-fuchsia-400/40',
    accent: '#d946ef',
  },
  Playful: {
    key: 'Playful',
    emoji: '😏',
    tagline: 'Cheeky grooves, peppy Punjabi & feel-good party hooks',
    genres: ['Pop', 'Punjabi', 'Dance'],
    gradient: 'from-pink-500/25 via-orange-500/15 to-yellow-500/20',
    border: 'border-pink-400/40',
    accent: '#f43f5e',
  },
  Calm: {
    key: 'Calm',
    emoji: '🕊️',
    tagline: 'Tranquil flutes, devotional chants & serene acoustics',
    genres: ['Calm', 'Ambient', 'Meditation'],
    gradient: 'from-sky-500/25 via-cyan-500/15 to-teal-500/20',
    border: 'border-sky-400/40',
    accent: '#0ea5e9',
  },
  Thoughtful: {
    key: 'Thoughtful',
    emoji: '🤔',
    tagline: 'Reflective indie, poetic lyrics & atmospheric instrumentals',
    genres: ['Acoustic', 'Indie', 'Instrumental'],
    gradient: 'from-indigo-500/25 via-slate-500/15 to-violet-500/20',
    border: 'border-indigo-400/40',
    accent: '#818cf8',
  },
};

export function getMoodMeta(mood) {
  return ALL_MOOD_META[mood] || ALL_MOOD_META.Neutral;
}

export const MUSIC_LANGUAGES = [
  'English',
  'Hindi',
  'Punjabi',
  'Haryanvi',
  'Marathi',
  'Devotional',
  'Regional',
  'Instrumental',
];

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
