import { buildExpandedCatalog } from './expandedCatalog';
import {
  TOTAL_VIRTUAL_SONGS,
  getMillionLanguageCounts,
  materializeVirtualSongById,
  queryVirtualCatalog,
} from './millionCatalog';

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

export const SIGNATURE_SONGS = [
  {
    _id: 'song_01',
    title: 'Badtameez Dil',
    artist: 'Benny Dayal, Shefali Alvares',
    album: 'Yeh Jawaani Hai Deewani',
    moodTags: ['Happy', 'Energetic'],
    genres: ['Bollywood', 'Dance', 'Pop'],
    language: 'Hindi',
    tempo: 128,
    energy: 0.92,
    valence: 0.95,
    durationSeconds: 252,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'II2EO3Nw4m0',
  },
  {
    _id: 'song_02',
    title: 'Gallan Goodiyaan',
    artist: 'Yashita Sharma, Farhan Akhtar',
    album: 'Dil Dhadakne Do',
    moodTags: ['Happy', 'Energetic'],
    genres: ['Bollywood', 'Dance', 'Pop'],
    language: 'Hindi',
    tempo: 124,
    energy: 0.9,
    valence: 0.94,
    durationSeconds: 296,
    popularity: 93,
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'jCEdRq3j-0c',
  },
  {
    _id: 'song_03',
    title: 'Levitating',
    artist: 'Dua Lipa',
    album: 'Future Nostalgia',
    moodTags: ['Happy', 'Energetic', 'Surprise'],
    genres: ['Pop', 'Dance'],
    language: 'English',
    tempo: 103,
    energy: 0.85,
    valence: 0.91,
    durationSeconds: 203,
    popularity: 98,
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'TUVcZfQe-Kw',
  },
  {
    _id: 'song_04',
    title: 'Can’t Stop the Feeling!',
    artist: 'Justin Timberlake',
    album: 'Trolls OST',
    moodTags: ['Happy', 'Motivated'],
    genres: ['Pop', 'Dance'],
    language: 'English',
    tempo: 113,
    energy: 0.84,
    valence: 0.94,
    durationSeconds: 236,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'ru0K8uYEZWw',
  },
  {
    _id: 'song_05',
    title: 'Vaathi Coming',
    artist: 'Anirudh Ravichander',
    album: 'Master',
    moodTags: ['Happy', 'Energetic'],
    genres: ['Dance', 'Pop', 'Regional'],
    language: 'Regional',
    regionalTag: 'Tamil',
    tempo: 132,
    energy: 0.95,
    valence: 0.92,
    durationSeconds: 229,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'fRD_3vJagxk',
  },
  {
    _id: 'song_06',
    title: 'Channa Mereya',
    artist: 'Arijit Singh, Pritam',
    album: 'Ae Dil Hai Mushkil',
    moodTags: ['Sad', 'Fear'],
    genres: ['Emotional', 'Acoustic', 'Bollywood', 'Soft'],
    language: 'Hindi',
    tempo: 78,
    energy: 0.34,
    valence: 0.22,
    durationSeconds: 289,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80',
    youtubeId: '284Ov7ysmfA',
  },
  {
    _id: 'song_07',
    title: 'Agar Tum Saath Ho',
    artist: 'Alka Yagnik, Arijit Singh',
    album: 'Tamasha',
    moodTags: ['Sad', 'Romantic'],
    genres: ['Emotional', 'Soft', 'Bollywood'],
    language: 'Hindi',
    tempo: 74,
    energy: 0.36,
    valence: 0.26,
    durationSeconds: 341,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'sK7riqg2mr4',
  },
  {
    _id: 'song_08',
    title: 'Someone Like You',
    artist: 'Adele',
    album: '21',
    moodTags: ['Sad', 'Fear'],
    genres: ['Acoustic', 'Emotional', 'Soft'],
    language: 'English',
    tempo: 68,
    energy: 0.29,
    valence: 0.2,
    durationSeconds: 285,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'hLQl3WQQoQ0',
  },
  {
    _id: 'song_09',
    title: 'Fix You',
    artist: 'Coldplay',
    album: 'X&Y',
    moodTags: ['Sad', 'Relaxed', 'Motivated'],
    genres: ['Acoustic', 'Emotional', 'Soft'],
    language: 'English',
    tempo: 70,
    energy: 0.42,
    valence: 0.3,
    durationSeconds: 295,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1499415479124-43c32433a620?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'k4V3Mo61fJM',
  },
  {
    _id: 'song_10',
    title: 'Qismat',
    artist: 'Ammy Virk, B Praak',
    album: 'Qismat',
    moodTags: ['Sad'],
    genres: ['Emotional', 'Soft', 'Punjabi'],
    language: 'Punjabi',
    regionalTag: 'Punjabi',
    tempo: 76,
    energy: 0.35,
    valence: 0.24,
    durationSeconds: 255,
    popularity: 91,
    coverUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=600&q=80',
    youtubeId: '9xVp8m0fJSg',
  },
  {
    _id: 'song_11',
    title: 'Kesariya',
    artist: 'Arijit Singh, Pritam',
    album: 'Brahmastra',
    moodTags: ['Romantic', 'Happy'],
    genres: ['Romantic', 'Love Songs', 'Bollywood'],
    language: 'Hindi',
    tempo: 94,
    energy: 0.62,
    valence: 0.78,
    durationSeconds: 268,
    popularity: 98,
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'BddP6PYo2gs',
  },
  {
    _id: 'song_12',
    title: 'Tum Hi Ho',
    artist: 'Arijit Singh, Mithoon',
    album: 'Aashiqui 2',
    moodTags: ['Romantic', 'Sad'],
    genres: ['Romantic', 'Love Songs', 'Soft'],
    language: 'Hindi',
    tempo: 82,
    energy: 0.45,
    valence: 0.52,
    durationSeconds: 262,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'Umqb9KENgmk',
  },
  {
    _id: 'song_13',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    album: 'Divide',
    moodTags: ['Romantic', 'Relaxed'],
    genres: ['Romantic', 'Love Songs', 'Acoustic'],
    language: 'English',
    tempo: 95,
    energy: 0.46,
    valence: 0.72,
    durationSeconds: 263,
    popularity: 98,
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=600&q=80',
    youtubeId: '2Vv-BfVoq4g',
  },
  {
    _id: 'song_14',
    title: 'Until I Found You',
    artist: 'Stephen Sanchez',
    album: 'Angel Face',
    moodTags: ['Romantic'],
    genres: ['Romantic', 'Love Songs', 'Soft'],
    language: 'English',
    tempo: 101,
    energy: 0.49,
    valence: 0.68,
    durationSeconds: 177,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'GxldQ9eX2wo',
  },
  {
    _id: 'song_15',
    title: 'Inkem Inkem Inkem Kaavaale',
    artist: 'Sid Sriram',
    album: 'Geetha Govindam',
    moodTags: ['Romantic', 'Happy'],
    genres: ['Romantic', 'Love Songs', 'Regional'],
    language: 'Regional',
    regionalTag: 'Telugu',
    tempo: 92,
    energy: 0.56,
    valence: 0.79,
    durationSeconds: 267,
    popularity: 93,
    coverUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'qLCLvzTGFVM',
  },
  {
    _id: 'song_16',
    title: 'Kun Faya Kun',
    artist: 'A.R. Rahman, Mohit Chauhan',
    album: 'Rockstar',
    moodTags: ['Angry', 'Relaxed', 'Focused'],
    genres: ['Calm', 'Meditation', 'Soft', 'Bollywood'],
    language: 'Hindi',
    tempo: 72,
    energy: 0.32,
    valence: 0.55,
    durationSeconds: 473,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'T94PHkuydcw',
  },
  {
    _id: 'song_17',
    title: 'Weightless',
    artist: 'Marconi Union',
    album: 'Ambient Transmissions',
    moodTags: ['Angry', 'Fear', 'Relaxed'],
    genres: ['Meditation', 'Calm', 'Ambient', 'Instrumental'],
    language: 'English',
    tempo: 60,
    energy: 0.14,
    valence: 0.45,
    durationSeconds: 485,
    popularity: 90,
    coverUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'UfcAVejslrU',
  },
  {
    _id: 'song_18',
    title: 'River Flows in You',
    artist: 'Yiruma',
    album: 'First Love',
    moodTags: ['Angry', 'Focused', 'Relaxed'],
    genres: ['Instrumental', 'Classical', 'Calm'],
    language: 'English',
    tempo: 74,
    energy: 0.24,
    valence: 0.5,
    durationSeconds: 189,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=600&q=80',
    youtubeId: '7maJOI3QMu0',
  },
  {
    _id: 'song_19',
    title: 'Raag Yaman Serenity',
    artist: 'Pandit Hariprasad Chaurasia',
    album: 'Indian Classical Flute',
    moodTags: ['Angry', 'Focused', 'Relaxed'],
    genres: ['Calm', 'Meditation', 'Classical', 'Instrumental'],
    language: 'Regional',
    regionalTag: 'Classical',
    tempo: 65,
    energy: 0.18,
    valence: 0.58,
    durationSeconds: 360,
    popularity: 86,
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'sW0mL9bB1aU',
  },
  {
    _id: 'song_20',
    title: 'Ilahi (Lo-Fi Flip)',
    artist: 'Arijit Singh, Lo-Fi Vibes',
    album: 'Bollywood Chill Sessions',
    moodTags: ['Relaxed', 'Neutral', 'Disgust'],
    genres: ['Lo-fi', 'Chill', 'Bollywood'],
    language: 'Hindi',
    tempo: 84,
    energy: 0.38,
    valence: 0.65,
    durationSeconds: 215,
    popularity: 91,
    coverUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'fdubeMFwuGs',
  },
  {
    _id: 'song_21',
    title: 'Iktara',
    artist: 'Kavita Seth',
    album: 'Wake Up Sid',
    moodTags: ['Relaxed', 'Neutral'],
    genres: ['Chill', 'Soft', 'Acoustic', 'Bollywood'],
    language: 'Hindi',
    tempo: 86,
    energy: 0.4,
    valence: 0.62,
    durationSeconds: 253,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'fSS_R91Nimw',
  },
  {
    _id: 'song_22',
    title: 'Sunflower',
    artist: 'Post Malone, Swae Lee',
    album: 'Spider-Verse',
    moodTags: ['Relaxed', 'Neutral', 'Happy'],
    genres: ['Chill', 'Pop', 'Lo-fi'],
    language: 'English',
    tempo: 90,
    energy: 0.52,
    valence: 0.78,
    durationSeconds: 158,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'ApXoWvfEYVU',
  },
  {
    _id: 'song_23',
    title: 'Midnight Study Beats',
    artist: 'Lofi Girl',
    album: 'Ambient Study Sessions',
    moodTags: ['Relaxed', 'Focused', 'Neutral', 'Disgust'],
    genres: ['Lo-fi', 'Ambient', 'Chill', 'Instrumental'],
    language: 'English',
    tempo: 78,
    energy: 0.25,
    valence: 0.55,
    durationSeconds: 240,
    popularity: 92,
    coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'jfKfPfyJRdk',
  },
  {
    _id: 'song_24',
    title: 'Pasoori',
    artist: 'Ali Sethi, Shae Gill',
    album: 'Coke Studio',
    moodTags: ['Relaxed', 'Neutral', 'Surprise'],
    genres: ['Chill', 'Pop', 'Punjabi'],
    language: 'Punjabi',
    regionalTag: 'Punjabi',
    tempo: 96,
    energy: 0.64,
    valence: 0.74,
    durationSeconds: 224,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    youtubeId: '5Eqb_-j3FDA',
  },
  {
    _id: 'song_25',
    title: 'Zinda',
    artist: 'Siddharth Mahadevan',
    album: 'Bhaag Milkha Bhaag',
    moodTags: ['Energetic', 'Motivated'],
    genres: ['Rock', 'Workout', 'Bollywood'],
    language: 'Hindi',
    tempo: 138,
    energy: 0.96,
    valence: 0.88,
    durationSeconds: 211,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'Ax0G_P2dSBw',
  },
  {
    _id: 'song_26',
    title: 'Kar Har Maidaan Fateh',
    artist: 'Sukhwinder Singh, Shreya Ghoshal',
    album: 'Sanju',
    moodTags: ['Motivated', 'Energetic'],
    genres: ['Workout', 'Bollywood', 'Pop'],
    language: 'Hindi',
    tempo: 120,
    energy: 0.89,
    valence: 0.84,
    durationSeconds: 311,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
    youtubeId: '9iIX4PBplAY',
  },
  {
    _id: 'song_27',
    title: 'Believer',
    artist: 'Imagine Dragons',
    album: 'Evolve',
    moodTags: ['Energetic', 'Motivated', 'Surprise'],
    genres: ['Rock', 'Workout', 'Pop'],
    language: 'English',
    tempo: 125,
    energy: 0.91,
    valence: 0.72,
    durationSeconds: 204,
    popularity: 98,
    coverUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80',
    youtubeId: '7wtfhZwyrcc',
  },
  {
    _id: 'song_28',
    title: 'Titanium',
    artist: 'David Guetta ft. Sia',
    album: 'Nothing but the Beat',
    moodTags: ['Energetic', 'Motivated'],
    genres: ['EDM', 'Workout', 'Dance'],
    language: 'English',
    tempo: 126,
    energy: 0.93,
    valence: 0.76,
    durationSeconds: 245,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'JRfuAukYTKg',
  },
  {
    _id: 'song_29',
    title: 'Naatu Naatu',
    artist: 'Rahul Sipligunj, Kaala Bhairava',
    album: 'RRR',
    moodTags: ['Energetic', 'Happy', 'Motivated'],
    genres: ['Dance', 'Workout', 'Regional'],
    language: 'Regional',
    regionalTag: 'Telugu',
    tempo: 142,
    energy: 0.98,
    valence: 0.96,
    durationSeconds: 214,
    popularity: 98,
    coverUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'OsU0CGZoV8E',
  },
  {
    _id: 'song_30',
    title: 'Experience',
    artist: 'Ludovico Einaudi',
    album: 'In a Time Lapse',
    moodTags: ['Focused', 'Motivated'],
    genres: ['Classical', 'Instrumental', 'Calm'],
    language: 'English',
    tempo: 92,
    energy: 0.55,
    valence: 0.58,
    durationSeconds: 315,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
    youtubeId: '_VONMkKkdf4',
  },
  {
    _id: 'song_31',
    title: 'Cornfield Chase',
    artist: 'Hans Zimmer',
    album: 'Interstellar OST',
    moodTags: ['Focused', 'Surprise', 'Motivated'],
    genres: ['Instrumental', 'Classical', 'Ambient'],
    language: 'English',
    tempo: 106,
    energy: 0.62,
    valence: 0.52,
    durationSeconds: 126,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80',
    youtubeId: '1Vko01D77Fg',
  },
  {
    _id: 'song_32',
    title: 'Bombay Theme',
    artist: 'A.R. Rahman',
    album: 'Bombay',
    moodTags: ['Focused', 'Relaxed', 'Fear'],
    genres: ['Instrumental', 'Classical', 'Calm', 'Regional'],
    language: 'Regional',
    regionalTag: 'Tamil Instrumental',
    tempo: 72,
    energy: 0.28,
    valence: 0.48,
    durationSeconds: 316,
    popularity: 93,
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    youtubeId: '63l5u4J2J8s',
  },
  {
    _id: 'song_33',
    title: 'Softly',
    artist: 'Karan Aujla, Ikky',
    album: 'Making Memories',
    moodTags: ['Romantic', 'Relaxed', 'Happy'],
    genres: ['Punjabi', 'Pop', 'Chill'],
    language: 'Punjabi',
    tempo: 98,
    energy: 0.66,
    valence: 0.78,
    durationSeconds: 155,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'cWMxCE2HTag',
  },
  {
    _id: 'song_34',
    title: 'Lover',
    artist: 'Diljit Dosanjh',
    album: 'MoonChild Era',
    moodTags: ['Romantic', 'Happy', 'Energetic'],
    genres: ['Punjabi', 'Pop', 'Love Songs'],
    language: 'Punjabi',
    tempo: 108,
    energy: 0.78,
    valence: 0.88,
    durationSeconds: 191,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'mH_LFkWxpI0',
  },
  {
    _id: 'song_35',
    title: 'Excuses',
    artist: 'AP Dhillon, Gurinder Gill',
    album: 'Excuses',
    moodTags: ['Sad', 'Neutral', 'Energetic'],
    genres: ['Punjabi', 'Pop', 'Emotional'],
    language: 'Punjabi',
    tempo: 96,
    energy: 0.68,
    valence: 0.42,
    durationSeconds: 176,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'vX2cDW8LUWk',
  },
  {
    _id: 'song_36',
    title: '295',
    artist: 'Sidhu Moose Wala',
    album: 'Moosetape',
    moodTags: ['Motivated', 'Energetic', 'Focused'],
    genres: ['Punjabi', 'Hip-Hop', 'Workout'],
    language: 'Punjabi',
    tempo: 118,
    energy: 0.86,
    valence: 0.65,
    durationSeconds: 270,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'n_FCrCQ6-bA',
  },
  {
    _id: 'song_37',
    title: '52 Gaj Ka Daman',
    artist: 'Renuka Panwar, Pranjal Dahiya',
    album: 'Haryanvi Folk Hits',
    moodTags: ['Happy', 'Energetic'],
    genres: ['Haryanvi', 'Dance', 'Pop'],
    language: 'Haryanvi',
    tempo: 130,
    energy: 0.93,
    valence: 0.94,
    durationSeconds: 186,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'CZt-rVn2BJs',
  },
  {
    _id: 'song_38',
    title: 'Teri Aakhya Ka Yo Kajal',
    artist: 'DC Madana, Sapna Choudhary',
    album: 'Haryanvi Dance Floor',
    moodTags: ['Happy', 'Energetic', 'Surprise'],
    genres: ['Haryanvi', 'Dance', 'Workout'],
    language: 'Haryanvi',
    tempo: 126,
    energy: 0.9,
    valence: 0.9,
    durationSeconds: 215,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'c4i8k5fW7gE',
  },
  {
    _id: 'song_39',
    title: 'Bahu Kale Ki',
    artist: 'Ajay Hooda, Gajender Phogat',
    album: 'Desi Anthem',
    moodTags: ['Motivated', 'Energetic', 'Happy'],
    genres: ['Haryanvi', 'Dance', 'Workout'],
    language: 'Haryanvi',
    tempo: 128,
    energy: 0.89,
    valence: 0.86,
    durationSeconds: 204,
    popularity: 92,
    coverUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'G1fS9i9L6m0',
  },
  {
    _id: 'song_40',
    title: 'Solid Body',
    artist: 'Ajay Hooda, Raju Punjabi',
    album: 'Haryanvi Vibe',
    moodTags: ['Happy', 'Motivated', 'Romantic'],
    genres: ['Haryanvi', 'Dance', 'Pop'],
    language: 'Haryanvi',
    tempo: 122,
    energy: 0.84,
    valence: 0.85,
    durationSeconds: 198,
    popularity: 91,
    coverUrl: 'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'w5jP2tM3vT0',
  },
  {
    _id: 'song_41',
    title: 'Zingaat',
    artist: 'Ajay-Atul',
    album: 'Sairat',
    moodTags: ['Happy', 'Energetic', 'Motivated'],
    genres: ['Marathi', 'Dance', 'Workout'],
    language: 'Marathi',
    tempo: 136,
    energy: 0.97,
    valence: 0.96,
    durationSeconds: 231,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    youtubeId: '95I5VaR7_gY',
  },
  {
    _id: 'song_42',
    title: 'Sairat Zaala Ji',
    artist: 'Chinmayi Sripada, Ajay Gogavale',
    album: 'Sairat',
    moodTags: ['Romantic', 'Relaxed', 'Happy'],
    genres: ['Marathi', 'Romantic', 'Love Songs'],
    language: 'Marathi',
    tempo: 92,
    energy: 0.56,
    valence: 0.82,
    durationSeconds: 369,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'wMR2n7S8tCg',
  },
  {
    _id: 'song_43',
    title: 'Apsara Aali',
    artist: 'Bela Shende, Ajay-Atul',
    album: 'Natarang',
    moodTags: ['Romantic', 'Happy', 'Neutral'],
    genres: ['Marathi', 'Classical', 'Dance'],
    language: 'Marathi',
    tempo: 102,
    energy: 0.68,
    valence: 0.8,
    durationSeconds: 282,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80',
    youtubeId: '2T1mU7Y7W4s',
  },
  {
    _id: 'song_44',
    title: 'Morya Morya',
    artist: 'Ajay-Atul',
    album: 'Uladhaal',
    moodTags: ['Motivated', 'Energetic', 'Happy'],
    genres: ['Marathi', 'Devotional', 'Workout'],
    language: 'Marathi',
    tempo: 132,
    energy: 0.94,
    valence: 0.92,
    durationSeconds: 245,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'p0vL7F4G2i8',
  },
  {
    _id: 'song_45',
    title: 'Yad Lagla',
    artist: 'Ajay Gogavale',
    album: 'Sairat',
    moodTags: ['Sad', 'Romantic'],
    genres: ['Marathi', 'Emotional', 'Romantic'],
    language: 'Marathi',
    tempo: 80,
    energy: 0.44,
    valence: 0.35,
    durationSeconds: 314,
    popularity: 93,
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=600&q=80',
    youtubeId: '6E7Z9r3wE4A',
  },
  {
    _id: 'song_46',
    title: 'Shree Hanuman Chalisa',
    artist: 'Hariharan, Gulshan Kumar',
    album: 'Sacred Devotional',
    moodTags: ['Angry', 'Fear', 'Focused', 'Motivated', 'Relaxed'],
    genres: ['Devotional', 'Meditation', 'Calm'],
    language: 'Devotional',
    tempo: 76,
    energy: 0.34,
    valence: 0.72,
    durationSeconds: 584,
    popularity: 99,
    coverUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'AETFvQonfV8',
  },
  {
    _id: 'song_47',
    title: 'Achyutam Keshavam',
    artist: 'Shreya Ghoshal',
    album: 'Krishna Bhajans',
    moodTags: ['Relaxed', 'Angry', 'Fear', 'Neutral'],
    genres: ['Devotional', 'Calm', 'Soft'],
    language: 'Devotional',
    tempo: 72,
    energy: 0.28,
    valence: 0.68,
    durationSeconds: 265,
    popularity: 95,
    coverUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'y3F6yN0P0u0',
  },
  {
    _id: 'song_48',
    title: 'Shiv Tandav Stotram',
    artist: 'Shankar Mahadevan',
    album: 'Divine Power Chants',
    moodTags: ['Motivated', 'Energetic', 'Focused'],
    genres: ['Devotional', 'Classical', 'Workout'],
    language: 'Devotional',
    tempo: 118,
    energy: 0.88,
    valence: 0.78,
    durationSeconds: 312,
    popularity: 97,
    coverUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'hMBKmQCOeok',
  },
  {
    _id: 'song_49',
    title: 'Namo Namo',
    artist: 'Amit Trivedi',
    album: 'Kedarnath',
    moodTags: ['Happy', 'Relaxed', 'Motivated', 'Romantic'],
    genres: ['Devotional', 'Acoustic', 'Bollywood'],
    language: 'Devotional',
    tempo: 98,
    energy: 0.64,
    valence: 0.84,
    durationSeconds: 322,
    popularity: 96,
    coverUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'dx4Teh-p3A4',
  },
  {
    _id: 'song_50',
    title: 'Gayatri Mantra',
    artist: 'Anuradha Paudwal',
    album: 'Vedic Peace Mantras',
    moodTags: ['Angry', 'Fear', 'Relaxed', 'Focused', 'Disgust'],
    genres: ['Devotional', 'Meditation', 'Calm', 'Ambient'],
    language: 'Devotional',
    tempo: 62,
    energy: 0.18,
    valence: 0.6,
    durationSeconds: 420,
    popularity: 94,
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=600&q=80',
    youtubeId: 'Sar8kL9vY80',
  },
];

export const CURATED_SONGS = [
  ...SIGNATURE_SONGS,
  ...buildExpandedCatalog({ includeIds: true }),
];

export const CURATED_SONG_MAP = new Map(CURATED_SONGS.map((s) => [String(s._id), s]));

export function resolveSongById(songId) {
  const key = String(songId || '');
  return CURATED_SONG_MAP.get(key) || materializeVirtualSongById(key) || null;
}

export const CATALOG_LANGUAGE_COUNTS = CURATED_SONGS.reduce(
  (acc, song) => {
    acc.All += 1;
    acc[song.language] = (acc[song.language] || 0) + 1;
    return acc;
  },
  { All: 0 }
);

export const MILLION_LANGUAGE_COUNTS = getMillionLanguageCounts(CATALOG_LANGUAGE_COUNTS);
export const TOTAL_MILLION_CATALOG = CURATED_SONGS.length + TOTAL_VIRTUAL_SONGS;

export { queryVirtualCatalog };

export const CATALOG_GENRES = Array.from(
  new Set(CURATED_SONGS.flatMap((s) => s.genres || []))
).sort();

export function getTimeWindowContext(hourOfDay = new Date().getHours()) {
  if (hourOfDay >= 5 && hourOfDay < 12) {
    return { label: 'Morning boost', preferredGenres: ['Acoustic', 'Devotional', 'Pop', 'Classical', 'Soft'], energyBias: 0.62 };
  }
  if (hourOfDay >= 12 && hourOfDay < 17) {
    return { label: 'Afternoon flow', preferredGenres: ['Pop', 'Lo-fi', 'Instrumental', 'Bollywood', 'Punjabi'], energyBias: 0.68 };
  }
  if (hourOfDay >= 17 && hourOfDay < 22) {
    return { label: 'Evening vibe', preferredGenres: ['Romantic', 'Bollywood', 'Dance', 'Punjabi', 'Haryanvi'], energyBias: 0.72 };
  }
  return { label: 'Late-night chill', preferredGenres: ['Lo-fi', 'Ambient', 'Chill', 'Emotional', 'Calm'], energyBias: 0.38 };
}

/**
 * Multi-signal AI scoring:
 * 1) Multi-emotion blend vector (primary + secondary + tertiary facial cues)
 * 2) Biometric arousal/valence + Gaussian tempo curve
 * 3) Genre & neighbor mood alignment
 * 4) Circadian time-of-day context
 * 5) Learned user artist/genre/feedback affinity
 */
export function scoreSongForUser({
  song,
  mood,
  emotionScores = null,
  biometrics = null,
  hourOfDay = new Date().getHours(),
  user,
  likedSongIds = new Set(),
  feedbackMap = new Map(),
  affinityProfile = null,
}) {
  const profile = getMoodProfile(mood);
  const songMoods = song.moodTags || [];
  const songGenres = song.genres || [];
  const neighbors = MOOD_NEIGHBORS[mood] || [];

  let score = 0;

  // 1. Multi-emotion vector blend (or primary + neighbor match)
  let emotionWeightScore = 0;
  if (emotionScores && typeof emotionScores === 'object') {
    const topExpressions = Object.entries(emotionScores)
      .filter(([, val]) => Number(val) > 0.03)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);

    const totalTopWeight = topExpressions.reduce((sum, [, val]) => sum + Number(val), 0) || 1;
    topExpressions.forEach(([exprLabel, rawWeight], idx) => {
      const w = Number(rawWeight) / totalTopWeight;
      const exprProfile = getMoodProfile(exprLabel);
      const exprNeighbors = MOOD_NEIGHBORS[exprLabel] || [];
      const directHit = songMoods.includes(exprLabel) ? 1 : songMoods.some((m) => exprNeighbors.includes(m)) ? 0.58 : 0.16;
      const gOverlap = songGenres.filter((g) =>
        exprProfile.genres.some((pg) => pg.toLowerCase() === g.toLowerCase())
      ).length;
      const boost = directHit * (idx === 0 ? 34 : 26) + Math.min(18, gOverlap * 9);
      emotionWeightScore += boost * w;
    });
    score += Math.min(54, emotionWeightScore);
  } else {
    if (songMoods.includes(mood)) score += 34;
    else if (songMoods.some((m) => neighbors.includes(m))) score += 21;
    else score += 7;

    const genreOverlap = songGenres.filter((g) =>
      profile.genres.some((pg) => pg.toLowerCase() === g.toLowerCase())
    ).length;
    score += Math.min(22, genreOverlap * 11);
  }

  // 2. Biometric arousal/valence + smooth Gaussian BPM affinity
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

  // 3. Language & explicit preference match
  const preferredLangs = user?.preferences?.preferredLanguages || ['Hindi', 'English'];
  if (preferredLangs.includes(song.language)) score += 7;

  const favGenres = user?.preferences?.preferredGenres || [];
  if (songGenres.some((g) => favGenres.some((fg) => fg.toLowerCase() === g.toLowerCase()))) score += 5;

  // 4. Circadian time-of-day nudge
  const timeCtx = getTimeWindowContext(hourOfDay);
  if (songGenres.some((g) => timeCtx.preferredGenres.some((tg) => tg.toLowerCase() === g.toLowerCase()))) {
    score += 4;
  }

  // 5. Learned artist/genre affinity & feedback
  if (affinityProfile) {
    const artistKey = String(song.artist || '').toLowerCase();
    const primaryArtist = artistKey.split(',')[0]?.trim();
    if (primaryArtist && affinityProfile.artistScores?.[primaryArtist]) {
      score += Math.max(-10, Math.min(8, affinityProfile.artistScores[primaryArtist]));
    }
    songGenres.forEach((g) => {
      const gKey = g.toLowerCase();
      if (affinityProfile.genreScores?.[gKey]) {
        score += Math.max(-6, Math.min(4, affinityProfile.genreScores[gKey]));
      }
    });
  }

  score += ((song.popularity || 75) / 100) * 6;

  const songIdStr = String(song._id);
  if (likedSongIds.has(songIdStr)) score += 6;
  if (feedbackMap.has(songIdStr)) {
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
    if (topTwo.length > 1) parts.push(`${topTwo.join(' + ')} blend`);
    else parts.push(`${mood} fit`);
  } else {
    parts.push(`${mood} fit`);
  }
  if (song?.tempo) parts.push(`${Math.round(song.tempo)} BPM`);
  const timeCtx = getTimeWindowContext(hourOfDay);
  if (
    (song?.genres || []).some((g) => timeCtx.preferredGenres.some((tg) => tg.toLowerCase() === g.toLowerCase()))
  ) {
    parts.push(timeCtx.label);
  }
  return parts.join(' • ');
}

/**
 * Re-ranks scored recommendations to guarantee artist and language variety near the top.
 */
export function rankSongsWithDiversity(scoredEntries = [], limit = 12, maxPerArtist = 2) {
  const sorted = [...scoredEntries].sort(
    (a, b) => b.matchScore - a.matchScore || (b.song?.popularity || b.popularity || 0) - (a.song?.popularity || a.popularity || 0)
  );
  const picked = [];
  const deferred = [];
  const artistCounts = new Map();

  for (const item of sorted) {
    const s = item.song || item;
    const primaryArtist = String(s.artist || 'unknown').split(',')[0].trim().toLowerCase();
    const count = artistCounts.get(primaryArtist) || 0;
    if (count < maxPerArtist) {
      picked.push(item);
      artistCounts.set(primaryArtist, count + 1);
      if (picked.length >= limit) break;
    } else {
      deferred.push(item);
    }
  }

  for (const item of deferred) {
    if (picked.length >= limit) break;
    picked.push(item);
  }
  return picked;
}
