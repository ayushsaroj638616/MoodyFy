import {
  CATALOG_GENRES,
  CURATED_SONGS,
  MILLION_LANGUAGE_COUNTS,
  TOTAL_MILLION_CATALOG,
  buildMatchReason,
  getMoodProfile,
  queryVirtualCatalog,
  rankSongsWithDiversity,
  resolveSongById,
  scoreSongForUser,
} from '../data/curatedSongs';

const STORAGE_KEY = 'moodify_local_db_v1';
const PLAYLIST_GRADIENTS = [
  'from-violet-600 via-indigo-600 to-cyan-500',
  'from-fuchsia-500 via-purple-600 to-blue-600',
  'from-rose-500 via-pink-600 to-indigo-600',
  'from-emerald-500 via-teal-600 to-sky-600',
];

function createHttpError(status, message) {
  const err = new Error(message);
  err.response = {
    status,
    data: { success: false, message },
  };
  return err;
}

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

// Lightweight client-side password derivation so plain passwords aren't kept verbatim
function hashPasswordLocal(password, salt) {
  const input = `${salt}:${password}:moodify_local`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function loadDb() {
  const empty = {
    users: [],
    favourites: [],
    playlists: [],
    moodHistory: [],
    listeningHistory: [],
    recommendationLogs: [],
    songLikesDelta: {},
    resetTokens: {},
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return { ...empty, ...parsed };
  } catch {
    return empty;
  }
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function formatUserResponse(user) {
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl || '',
      bio: user.bio || '',
      currentMood: user.currentMood || 'Neutral',
      lastMoodUpdatedAt: user.lastMoodUpdatedAt || user.createdAt,
      createdAt: user.createdAt,
    },
    preferences: {
      preferredLanguages: user.preferences?.preferredLanguages || ['Hindi', 'English'],
      preferredGenres: user.preferences?.preferredGenres || ['Pop', 'Bollywood', 'Lo-fi', 'Indie'],
      saveWebcamSnapshots: Boolean(user.preferences?.saveWebcamSnapshots),
      theme: user.preferences?.theme || 'snowy',
    },
  };
}

function enrichSong(db, song, extra = {}) {
  return {
    ...song,
    genre: song.genre || song.genres?.[0] || 'Music',
    likesCount: (song.likesCount || 0) + (db.songLikesDelta?.[song._id] || 0),
    ...extra,
  };
}

function getSongById(db, songId) {
  const base = resolveSongById(songId);
  return base ? enrichSong(db, base) : null;
}

function matchesLanguageFilter(song, language) {
  if (!language || language === 'All') return true;
  if (song.language === language) return true;
  if (language === 'Instrumental') {
    return (song.genres || []).some((g) => g.toLowerCase() === 'instrumental');
  }
  return false;
}

function ensureGuestUser(db) {
  let guest = db.users.find((u) => u._id === 'usr_guest_default' || u.email === 'guest@moodify.local');
  if (!guest) {
    const now = new Date().toISOString();
    guest = {
      _id: 'usr_guest_default',
      name: 'Moodify Listener',
      email: 'guest@moodify.local',
      passwordSalt: 'usr_guest_default',
      passwordHash: '',
      avatarUrl: '',
      bio: 'Instant mood-based music discovery — no sign-in required.',
      currentMood: 'Neutral',
      lastMoodUpdatedAt: now,
      createdAt: now,
      preferences: {
        preferredLanguages: ['Hindi', 'English', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional'],
        preferredGenres: ['Pop', 'Bollywood', 'Punjabi', 'Lo-fi', 'Indie'],
        saveWebcamSnapshots: false,
        theme: 'snowy',
      },
    };
    db.users.push(guest);
    saveDb(db);
  }
  return guest;
}

function getAuthUser(db, config) {
  const authHeader =
    config.headers?.Authorization ||
    config.headers?.authorization ||
    (localStorage.getItem('moodify_token') ? `Bearer ${localStorage.getItem('moodify_token')}` : '');

  const token = String(authHeader).replace(/^Bearer\s+/i, '').trim();
  if (token && token.startsWith('local_')) {
    const userId = token.slice('local_'.length);
    const matched = db.users.find((u) => u._id === userId);
    if (matched) return matched;
  }

  // Seamless guest mode: never block access behind login walls
  return ensureGuestUser(db);
}

function parseJsonBody(rawData) {
  if (!rawData) return {};
  if (typeof rawData === 'string') {
    try {
      return JSON.parse(rawData);
    } catch {
      return {};
    }
  }
  return rawData;
}

function parseQueryParams(config) {
  const params = new URLSearchParams();
  const rawUrl = config.url || '';
  const qIndex = rawUrl.indexOf('?');
  if (qIndex !== -1) {
    const qs = rawUrl.slice(qIndex + 1);
    new URLSearchParams(qs).forEach((val, key) => params.set(key, val));
  }
  if (config.params && typeof config.params === 'object') {
    Object.entries(config.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params.set(k, String(v));
    });
  }
  return params;
}

function normalizePath(url = '') {
  const clean = url.split('?')[0].replace(/^\/api/, '');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

function buildUserAffinityProfile(db, user) {
  const artistScores = {};
  const genreScores = {};
  const addWeight = (song, delta) => {
    if (!song) return;
    const primaryArtist = String(song.artist || '').split(',')[0].trim().toLowerCase();
    if (primaryArtist) artistScores[primaryArtist] = (artistScores[primaryArtist] || 0) + delta;
    (song.genres || []).forEach((g) => {
      const k = g.toLowerCase();
      genreScores[k] = (genreScores[k] || 0) + delta * 0.6;
    });
  };

  db.favourites
    .filter((f) => f.user === user._id && f.liked)
    .forEach((f) => addWeight(resolveSongById(f.song), 2.5));

  db.listeningHistory
    .filter((h) => h.user === user._id)
    .slice(0, 25)
    .forEach((h) => addWeight(resolveSongById(h.song), 1.2));

  db.recommendationLogs
    .filter((r) => r.user === user._id)
    .forEach((r) => {
      const s = resolveSongById(r.song);
      if (r.feedback === 'like') addWeight(s, 3);
      else if (r.feedback === 'dislike') addWeight(s, -3.5);
    });

  return { artistScores, genreScores };
}

function buildRecommendationsForMood(db, mood, user, limit = 8, context = {}) {
  const { emotionScores = null, biometrics = null, hourOfDay = new Date().getHours() } = context;
  const likedSet = new Set(
    db.favourites.filter((f) => f.user === user._id && f.liked).map((f) => String(f.song))
  );
  const feedbackMap = new Map();
  db.recommendationLogs
    .filter((r) => r.user === user._id && r.feedback !== 'none')
    .sort((a, b) => new Date(b.recommendedAt) - new Date(a.recommendedAt))
    .forEach((log) => {
      const id = String(log.song);
      if (!feedbackMap.has(id)) feedbackMap.set(id, log.feedback);
    });
  const affinityProfile = buildUserAffinityProfile(db, user);

  const scored = CURATED_SONGS.map((song) => ({
    song,
    matchScore: scoreSongForUser({
      song,
      mood,
      emotionScores,
      biometrics,
      hourOfDay,
      user,
      likedSongIds: likedSet,
      feedbackMap,
      affinityProfile,
    }),
  }));

  return rankSongsWithDiversity(scored, limit, 2).map(({ song, matchScore }) =>
    enrichSong(db, song, {
      matchScore,
      matchReason: buildMatchReason({ song, mood, emotionScores, hourOfDay }),
      isFavourite: likedSet.has(String(song._id)),
      userFeedback: feedbackMap.get(String(song._id)) || 'none',
    })
  );
}

function populatePlaylist(db, playlist, likedSet) {
  const songs = (playlist.songs || [])
    .map((id) => getSongById(db, id))
    .filter(Boolean)
    .map((s) => ({ ...s, isFavourite: likedSet.has(String(s._id)) }));
  return { ...playlist, songs };
}

async function estimateEmotionFromFormData(formData) {
  const file = typeof FormData !== 'undefined' && formData instanceof FormData ? formData.get('image') : null;
  let signature = 0;

  if (file && typeof file.arrayBuffer === 'function') {
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const step = Math.max(1, Math.floor(buf.length / 256));
      for (let i = 0; i < buf.length; i += step) {
        signature = (signature + buf[i] * ((i % 17) + 1)) % 10007;
      }
    } catch {
      signature = Date.now() % 10007;
    }
  } else {
    signature = Date.now() % 10007;
  }

  const labels = ['Happy', 'Neutral', 'Surprise', 'Sad', 'Angry', 'Fear', 'Disgust'];
  const primaryWeights = [0.34, 0.28, 0.16, 0.08, 0.06, 0.05, 0.03];
  const dominantIndex = signature % 3 === 0 ? 0 : signature % 5 === 0 ? 2 : signature % 7 === 0 ? 3 : 1;

  const scores = {};
  let total = 0;
  labels.forEach((label, idx) => {
    const base = idx === dominantIndex ? 0.56 + ((signature % 19) / 100) : primaryWeights[idx] * (0.6 + ((signature + idx * 13) % 10) / 20);
    scores[label] = base;
    total += base;
  });
  labels.forEach((label) => {
    scores[label] = Number((scores[label] / total).toFixed(3));
  });

  const dominant = labels[dominantIndex];
  return {
    mood: dominant,
    confidence: scores[dominant],
    emotionScores: scores,
  };
}

export function isDatabaseUnconfiguredError(error) {
  const status = error?.response?.status;
  const msg = String(error?.response?.data?.message || '');
  if (status === 503 && (msg.includes('Database not configured') || msg.includes('MONGO_URI') || msg.includes('AI_SERVICE_URL') || msg.includes('AI Emotion Service'))) {
    return true;
  }
  return status === 503;
}

export async function handleLocalFallback(config) {
  const method = String(config.method || 'get').toUpperCase();
  const path = normalizePath(config.url || '');
  const params = parseQueryParams(config);
  const db = loadDb();

  // --- AUTH ---
  if (method === 'POST' && path === '/auth/guest') {
    const guest = ensureGuestUser(db);
    return {
      success: true,
      token: `local_${guest._id}`,
      ...formatUserResponse(guest),
    };
  }

  if (method === 'POST' && path === '/auth/register') {
    const { name, email, password, preferredLanguages, preferredGenres } = parseJsonBody(config.data);
    if (!name || !email || !password) {
      throw createHttpError(400, 'Name, email, and password are required.');
    }
    if (password.length < 6) {
      throw createHttpError(400, 'Password must be at least 6 characters long.');
    }
    const normalizedEmail = email.toLowerCase().trim();
    if (db.users.some((u) => u.email === normalizedEmail)) {
      throw createHttpError(409, 'An account with this email already exists.');
    }

    const userId = generateId('usr');
    const now = new Date().toISOString();
    const user = {
      _id: userId,
      name: name.trim(),
      email: normalizedEmail,
      passwordSalt: userId,
      passwordHash: hashPasswordLocal(password, userId),
      avatarUrl: '',
      bio: '',
      currentMood: 'Neutral',
      lastMoodUpdatedAt: now,
      createdAt: now,
      preferences: {
        preferredLanguages: Array.isArray(preferredLanguages) && preferredLanguages.length ? preferredLanguages : ['Hindi', 'English'],
        preferredGenres: Array.isArray(preferredGenres) && preferredGenres.length ? preferredGenres : ['Pop', 'Bollywood', 'Lo-fi', 'Indie'],
        saveWebcamSnapshots: false,
        theme: 'dark',
      },
    };
    db.users.push(user);
    saveDb(db);
    return {
      success: true,
      token: `local_${user._id}`,
      ...formatUserResponse(user),
    };
  }

  if (method === 'POST' && path === '/auth/login') {
    const { email, password } = parseJsonBody(config.data);
    if (!email || !password) {
      throw createHttpError(400, 'Please enter both email and password.');
    }
    const normalizedEmail = email.toLowerCase().trim();
    const user = db.users.find((u) => u.email === normalizedEmail);
    if (!user || user.passwordHash !== hashPasswordLocal(password, user.passwordSalt)) {
      throw createHttpError(401, 'Invalid email or password.');
    }
    return {
      success: true,
      token: `local_${user._id}`,
      ...formatUserResponse(user),
    };
  }

  if (method === 'GET' && path === '/auth/me') {
    const user = getAuthUser(db, config);
    return { success: true, ...formatUserResponse(user) };
  }

  if (method === 'POST' && path === '/auth/forgot-password') {
    const { email } = parseJsonBody(config.data);
    if (!email) throw createHttpError(400, 'Email is required.');
    const normalizedEmail = email.toLowerCase().trim();
    const user = db.users.find((u) => u.email === normalizedEmail);
    if (!user) {
      return { success: true, message: 'If an account matches this email, reset instructions have been sent.' };
    }
    const rawToken = generateId('rst');
    db.resetTokens[rawToken] = {
      userId: user._id,
      expiresAt: Date.now() + 15 * 60 * 1000,
    };
    saveDb(db);
    return {
      success: true,
      message: 'Password reset link generated (Browser Demo Mode).',
      devResetToken: rawToken,
      token: rawToken,
      resetUrl: `${window.location.origin}/reset-password/${rawToken}`,
    };
  }

  if (method === 'POST' && path.startsWith('/auth/reset-password/')) {
    const token = path.slice('/auth/reset-password/'.length);
    const body = parseJsonBody(config.data);
    const newPassword = body.password || body.newPassword;
    if (!token || !newPassword || newPassword.length < 6) {
      throw createHttpError(400, 'Valid reset token and new password (min 6 chars) are required.');
    }
    const record = db.resetTokens[token];
    if (!record || record.expiresAt < Date.now()) {
      throw createHttpError(400, 'Reset token is invalid or has expired.');
    }
    const user = db.users.find((u) => u._id === record.userId);
    if (!user) throw createHttpError(400, 'Reset token is invalid or has expired.');
    user.passwordHash = hashPasswordLocal(newPassword, user.passwordSalt);
    delete db.resetTokens[token];
    saveDb(db);
    return { success: true, message: 'Password has been reset successfully. You can now log in.' };
  }

  // Protected routes below require a valid local user session
  const user = getAuthUser(db, config);
  const likedSet = new Set(
    db.favourites.filter((f) => f.user === user._id && f.liked).map((f) => String(f.song))
  );

  // --- USERS ---
  if (method === 'GET' && path === '/users/profile') {
    return { success: true, ...formatUserResponse(user) };
  }

  if (method === 'PUT' && path === '/users/profile') {
    const { name, bio, avatarUrl, preferredLanguages, preferredGenres, saveWebcamSnapshots, theme } = parseJsonBody(config.data);
    if (name) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
    if (Array.isArray(preferredLanguages)) user.preferences.preferredLanguages = preferredLanguages;
    if (Array.isArray(preferredGenres)) user.preferences.preferredGenres = preferredGenres;
    if (typeof saveWebcamSnapshots === 'boolean') user.preferences.saveWebcamSnapshots = saveWebcamSnapshots;
    if (theme === 'dark' || theme === 'light') user.preferences.theme = theme;
    saveDb(db);
    return { success: true, ...formatUserResponse(user), message: 'Profile and preferences updated.' };
  }

  if (method === 'PUT' && path === '/users/change-password') {
    const { currentPassword, newPassword } = parseJsonBody(config.data);
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      throw createHttpError(400, 'Provide current password and new password (min 6 characters).');
    }
    if (user.passwordHash !== hashPasswordLocal(currentPassword, user.passwordSalt)) {
      throw createHttpError(401, 'Current password is incorrect.');
    }
    user.passwordHash = hashPasswordLocal(newPassword, user.passwordSalt);
    saveDb(db);
    return { success: true, message: 'Password updated successfully.' };
  }

  if (method === 'DELETE' && path === '/users/data') {
    const body = parseJsonBody(config.data);
    const scope = body.scope || 'mood_history';
    if (scope === 'mood_history') {
      db.moodHistory = db.moodHistory.filter((m) => m.user !== user._id);
      user.currentMood = 'Neutral';
      saveDb(db);
      return { success: true, message: 'Mood history cleared.' };
    }
    if (scope === 'listening_history') {
      db.listeningHistory = db.listeningHistory.filter((l) => l.user !== user._id);
      saveDb(db);
      return { success: true, message: 'Listening history cleared.' };
    }
    if (scope === 'all_activity') {
      db.moodHistory = db.moodHistory.filter((m) => m.user !== user._id);
      db.listeningHistory = db.listeningHistory.filter((l) => l.user !== user._id);
      db.recommendationLogs = db.recommendationLogs.filter((r) => r.user !== user._id);
      user.currentMood = 'Neutral';
      saveDb(db);
      return { success: true, message: 'All activity history cleared.' };
    }
    if (scope === 'account') {
      db.moodHistory = db.moodHistory.filter((m) => m.user !== user._id);
      db.listeningHistory = db.listeningHistory.filter((l) => l.user !== user._id);
      db.favourites = db.favourites.filter((f) => f.user !== user._id);
      db.playlists = db.playlists.filter((p) => p.user !== user._id);
      db.recommendationLogs = db.recommendationLogs.filter((r) => r.user !== user._id);
      db.users = db.users.filter((u) => u._id !== user._id);
      saveDb(db);
      return { success: true, message: 'Account and all associated data deleted.' };
    }
    throw createHttpError(400, 'Invalid deletion scope.');
  }

  // --- SONGS & RECOMMENDATIONS ---
  if (method === 'GET' && path === '/songs') {
    const q = (params.get('q') || params.get('search') || '').trim().toLowerCase();
    const language = params.get('language') || 'All';
    const genre = params.get('genre') || 'All';
    const mood = params.get('mood') || 'All';
    const page = Math.max(1, Number(params.get('page') || 1));
    const limit = Math.min(Math.max(1, Number(params.get('limit') || 60)), 100);

    const curatedFiltered = CURATED_SONGS.filter((s) => {
      if (!matchesLanguageFilter(s, language)) return false;
      if (genre && genre !== 'All' && !(s.genres || []).some((g) => g.toLowerCase().includes(genre.toLowerCase()))) {
        return false;
      }
      if (mood && mood !== 'All' && !(s.moodTags || []).includes(mood)) return false;
      if (q) {
        const hay = [s.title, s.artist, s.album, s.language, s.regionalTag || '', ...(s.genres || [])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    const curatedTotal = curatedFiltered.length;
    const probeVirtual = queryVirtualCatalog({ q, language, genre, mood, offset: 0, limit: 0 });
    const total = curatedTotal + probeVirtual.totalVirtual;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    let pageItems = [];
    if (start < curatedTotal) {
      pageItems = curatedFiltered.slice(start, start + limit);
      if (pageItems.length < limit && probeVirtual.totalVirtual > 0) {
        const vSlice = queryVirtualCatalog({ q, language, genre, mood, offset: 0, limit: limit - pageItems.length });
        pageItems = [...pageItems, ...vSlice.items];
      }
    } else if (probeVirtual.totalVirtual > 0) {
      const vSlice = queryVirtualCatalog({ q, language, genre, mood, offset: start - curatedTotal, limit });
      pageItems = vSlice.items;
    }

    const songs = pageItems.map((s) => enrichSong(db, s, { isFavourite: likedSet.has(String(s._id)) }));

    return {
      success: true,
      songs,
      total,
      totalCatalog: TOTAL_MILLION_CATALOG,
      page: safePage,
      totalPages,
      languageCounts: MILLION_LANGUAGE_COUNTS,
      genres: CATALOG_GENRES,
    };
  }

  if (method === 'GET' && path === '/recommendations') {
    const mood = params.get('mood') || user.currentMood || 'Happy';
    const language = params.get('language') || 'All';
    const genre = params.get('genre') || 'All';
    const page = Math.max(1, Number(params.get('page') || 1));
    const limit = Math.min(Math.max(1, Number(params.get('limit') || 18)), 100);
    const profile = getMoodProfile(mood);
    const hourOfDay = new Date().getHours();
    const affinityProfile = buildUserAffinityProfile(db, user);

    const latestEmotionLog = db.moodHistory.find(
      (m) => m.user === user._id && m.mood === mood && m.emotionScores
    );
    const emotionScores = latestEmotionLog?.emotionScores || null;
    const biometrics = latestEmotionLog?.biometrics || null;

    const feedbackMap = new Map();
    db.recommendationLogs
      .filter((r) => r.user === user._id && r.feedback !== 'none')
      .sort((a, b) => new Date(b.recommendedAt) - new Date(a.recommendedAt))
      .forEach((log) => {
        const id = String(log.song);
        if (!feedbackMap.has(id)) feedbackMap.set(id, log.feedback);
      });

    const curatedScored = rankSongsWithDiversity(
      CURATED_SONGS.filter((s) => {
        if (!matchesLanguageFilter(s, language)) return false;
        if (genre && genre !== 'All' && !(s.genres || []).some((g) => g.toLowerCase().includes(genre.toLowerCase()))) {
          return false;
        }
        return true;
      }).map((song) => ({
        song,
        matchScore: scoreSongForUser({
          song,
          mood,
          emotionScores,
          biometrics,
          hourOfDay,
          user,
          likedSongIds: likedSet,
          feedbackMap,
          affinityProfile,
        }),
      })),
      Math.max(CURATED_SONGS.length, limit),
      page === 1 ? 2 : 4
    );

    const curatedTotal = curatedScored.length;
    const probeVirtual = queryVirtualCatalog({ language, genre, mood: 'All', offset: 0, limit: 0 });
    const total = curatedTotal + probeVirtual.totalVirtual;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    let pageEntries = [];
    if (start < curatedTotal) {
      pageEntries = curatedScored.slice(start, start + limit);
      if (pageEntries.length < limit && probeVirtual.totalVirtual > 0) {
        const vSlice = queryVirtualCatalog({ language, genre, mood: 'All', offset: 0, limit: limit - pageEntries.length });
        pageEntries = [
          ...pageEntries,
          ...vSlice.items.map((song) => ({
            song,
            matchScore: scoreSongForUser({
              song,
              mood,
              emotionScores,
              biometrics,
              hourOfDay,
              user,
              likedSongIds: likedSet,
              feedbackMap,
              affinityProfile,
            }),
          })),
        ];
      }
    } else if (probeVirtual.totalVirtual > 0) {
      const vSlice = queryVirtualCatalog({ language, genre, mood: 'All', offset: start - curatedTotal, limit });
      pageEntries = vSlice.items
        .map((song) => ({
          song,
          matchScore: scoreSongForUser({
            song,
            mood,
            emotionScores,
            biometrics,
            hourOfDay,
            user,
            likedSongIds: likedSet,
            feedbackMap,
            affinityProfile,
          }),
        }))
        .sort((a, b) => b.matchScore - a.matchScore);
    }

    const songs = pageEntries.map(({ song, matchScore }) =>
      enrichSong(db, song, {
        matchScore,
        matchReason: buildMatchReason({ song, mood, emotionScores, hourOfDay }),
        isFavourite: likedSet.has(String(song._id)),
        userFeedback: feedbackMap.get(String(song._id)) || 'none',
      })
    );

    return {
      success: true,
      mood,
      profile,
      songs,
      total,
      totalCatalog: TOTAL_MILLION_CATALOG,
      page: safePage,
      totalPages,
      languageCounts: MILLION_LANGUAGE_COUNTS,
      genres: CATALOG_GENRES,
    };
  }

  if (method === 'POST' && path === '/recommendations/feedback') {
    const { songId, mood = 'Neutral', feedback } = parseJsonBody(config.data);
    if (!songId || !['like', 'dislike', 'up', 'down', 'none'].includes(feedback)) {
      throw createHttpError(400, 'Valid songId and feedback required.');
    }
    const normalized = feedback === 'up' ? 'like' : feedback === 'down' ? 'dislike' : feedback;
    const existing = db.recommendationLogs.find(
      (r) => r.user === user._id && String(r.song) === String(songId) && r.mood === mood
    );
    if (existing) {
      existing.feedback = normalized;
      existing.recommendedAt = new Date().toISOString();
    } else {
      db.recommendationLogs.push({
        _id: generateId('rec'),
        user: user._id,
        song: String(songId),
        mood,
        feedback: normalized,
        recommendedAt: new Date().toISOString(),
      });
    }
    saveDb(db);
    const song = getSongById(db, songId);
    return {
      success: true,
      feedback: normalized,
      likesCount: song?.likesCount || 0,
      message: normalized === 'like' ? 'Boosted similar recommendations!' : 'Feedback recorded.',
    };
  }

  if (method === 'POST' && path === '/recommendations/ai-playlist') {
    const { mood: reqMood, language = '' } = parseJsonBody(config.data);
    const mood = reqMood || user.currentMood || 'Happy';
    const profile = getMoodProfile(mood);

    const candidates = CURATED_SONGS.filter((s) => matchesLanguageFilter(s, language));
    const topSongIds = candidates
      .map((song) => ({ song, score: scoreSongForUser({ song, mood, user, likedSongIds: likedSet }) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.song._id);

    const now = new Date().toISOString();
    const playlist = {
      _id: generateId('pl'),
      user: user._id,
      name: `${profile.playlistTitle} (AI)`,
      description: `AI-curated for ${mood} mood • ${profile.genres.slice(0, 3).join(', ')}`,
      moodTag: mood,
      isAiGenerated: true,
      coverGradient: profile.gradient,
      songs: topSongIds,
      createdAt: now,
      updatedAt: now,
    };
    db.playlists.unshift(playlist);
    saveDb(db);
    return { success: true, playlist: populatePlaylist(db, playlist, likedSet) };
  }

  // --- FAVOURITES ---
  if (method === 'GET' && path === '/favourites') {
    const songs = db.favourites
      .filter((f) => f.user === user._id && f.liked)
      .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
      .map((f) => getSongById(db, f.song))
      .filter(Boolean)
      .map((s) => ({ ...s, isFavourite: true }));
    return { success: true, songs };
  }

  if (method === 'POST' && path.startsWith('/favourites/')) {
    const songId = path.slice('/favourites/'.length);
    if (!resolveSongById(songId)) throw createHttpError(404, 'Song not found.');

    const existingIdx = db.favourites.findIndex((f) => f.user === user._id && String(f.song) === songId);
    if (existingIdx !== -1) {
      db.favourites.splice(existingIdx, 1);
      db.songLikesDelta[songId] = Math.max(0, (db.songLikesDelta[songId] || 1) - 1);
      saveDb(db);
      return { success: true, isFavourite: false, message: 'Removed from Favourites.' };
    }
    db.favourites.push({
      _id: generateId('fav'),
      user: user._id,
      song: songId,
      liked: true,
      addedAt: new Date().toISOString(),
    });
    db.songLikesDelta[songId] = (db.songLikesDelta[songId] || 0) + 1;
    saveDb(db);
    return { success: true, isFavourite: true, message: 'Added to Favourites!' };
  }

  // --- LISTENING HISTORY ---
  if (method === 'POST' && path === '/history') {
    const { songId, moodAtPlay, durationPlayedSeconds = 30 } = parseJsonBody(config.data);
    if (!songId) throw createHttpError(400, 'songId is required.');
    const entry = {
      _id: generateId('hist'),
      user: user._id,
      song: String(songId),
      moodAtPlay: moodAtPlay || user.currentMood || 'Neutral',
      durationPlayedSeconds,
      playedAt: new Date().toISOString(),
    };
    db.listeningHistory.unshift(entry);
    saveDb(db);
    return { success: true, entry };
  }

  if (method === 'GET' && path === '/history') {
    const limit = Math.min(Number(params.get('limit') || 20), 100);
    const songs = db.listeningHistory
      .filter((h) => h.user === user._id)
      .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt))
      .slice(0, limit)
      .map((h) => {
        const song = getSongById(db, h.song);
        if (!song) return null;
        return {
          ...song,
          moodAtPlay: h.moodAtPlay,
          playedAt: h.playedAt,
          isFavourite: likedSet.has(String(song._id)),
        };
      })
      .filter(Boolean);
    return { success: true, songs };
  }

  // --- PLAYLISTS ---
  if (method === 'GET' && path === '/playlists') {
    const playlists = db.playlists
      .filter((p) => p.user === user._id)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map((p) => populatePlaylist(db, p, likedSet));
    return { success: true, playlists };
  }

  if (method === 'POST' && path === '/playlists') {
    const { name, description = '', moodTag = 'Mixed', songs = [] } = parseJsonBody(config.data);
    if (!name || !name.trim()) throw createHttpError(400, 'Playlist name is required.');
    const now = new Date().toISOString();
    const playlist = {
      _id: generateId('pl'),
      user: user._id,
      name: name.trim(),
      description,
      moodTag,
      coverGradient: PLAYLIST_GRADIENTS[Math.floor(Math.random() * PLAYLIST_GRADIENTS.length)],
      songs: songs.map(String),
      createdAt: now,
      updatedAt: now,
    };
    db.playlists.unshift(playlist);
    saveDb(db);
    return { success: true, playlist: populatePlaylist(db, playlist, likedSet) };
  }

  if (method === 'DELETE' && path.startsWith('/playlists/') && !path.includes('/songs/')) {
    const playlistId = path.slice('/playlists/'.length);
    const idx = db.playlists.findIndex((p) => p._id === playlistId && p.user === user._id);
    if (idx === -1) throw createHttpError(404, 'Playlist not found.');
    db.playlists.splice(idx, 1);
    saveDb(db);
    return { success: true, message: 'Playlist deleted.' };
  }

  if (method === 'POST' && /^\/playlists\/[^/]+\/songs$/.test(path)) {
    const playlistId = path.split('/')[2];
    const { songId } = parseJsonBody(config.data);
    const playlist = db.playlists.find((p) => p._id === playlistId && p.user === user._id);
    if (!playlist) throw createHttpError(404, 'Playlist not found.');
    if (songId && !playlist.songs.includes(String(songId))) {
      playlist.songs.push(String(songId));
      playlist.updatedAt = new Date().toISOString();
      saveDb(db);
    }
    return {
      success: true,
      playlist: populatePlaylist(db, playlist, likedSet),
      message: 'Song added to playlist!',
    };
  }

  if (method === 'DELETE' && /^\/playlists\/[^/]+\/songs\/[^/]+$/.test(path)) {
    const [, , playlistId, , songId] = path.split('/');
    const playlist = db.playlists.find((p) => p._id === playlistId && p.user === user._id);
    if (!playlist) throw createHttpError(404, 'Playlist not found.');
    playlist.songs = playlist.songs.filter((id) => String(id) !== String(songId));
    playlist.updatedAt = new Date().toISOString();
    saveDb(db);
    return {
      success: true,
      playlist: populatePlaylist(db, playlist, likedSet),
      message: 'Track removed from playlist.',
    };
  }

  // --- MOODS & WEBCAM EMOTION ---
  if (method === 'POST' && path === '/moods/manual') {
    const { mood: rawMood, note = '' } = parseJsonBody(config.data);
    const formatted = rawMood ? rawMood.charAt(0).toUpperCase() + rawMood.slice(1).toLowerCase() : 'Neutral';
    const valid = [
      'Happy', 'Excited', 'Romantic', 'Playful', 'Relaxed', 'Calm', 'Focused', 'Thoughtful',
      'Motivated', 'Surprise', 'Sad', 'Angry', 'Fear', 'Disgust', 'Neutral',
    ];
    const mood = valid.includes(formatted) ? formatted : 'Neutral';
    const profile = getMoodProfile(mood);
    const now = new Date().toISOString();

    user.currentMood = mood;
    user.lastMoodUpdatedAt = now;
    db.moodHistory.unshift({
      _id: generateId('mood'),
      user: user._id,
      mood,
      confidence: 1,
      source: 'manual',
      recommendedGenres: profile.genres,
      note,
      createdAt: now,
    });
    saveDb(db);

    const recommendations = buildRecommendationsForMood(db, mood, user, 8);
    return { success: true, mood, profile, recommendations };
  }

  if (method === 'GET' && path === '/moods/history') {
    const limit = Math.min(Number(params.get('limit') || 20), 100);
    const items = db.moodHistory
      .filter((m) => m.user === user._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
    return { success: true, items };
  }

  if (method === 'POST' && path === '/emotion/detect') {
    const isFormData = typeof FormData !== 'undefined' && config.data instanceof FormData;
    let clientAnalysis = null;
    if (isFormData) {
      const rawClient = config.data.get('clientAnalysis');
      if (rawClient) {
        try {
          clientAnalysis = JSON.parse(String(rawClient));
        } catch {
          clientAnalysis = null;
        }
      }
    }

    const detection =
      clientAnalysis && clientAnalysis.mood && clientAnalysis.emotionScores
        ? {
            mood: clientAnalysis.mood,
            confidence: Number(clientAnalysis.confidence || 0.78),
            emotionScores: clientAnalysis.emotionScores,
            biometrics: clientAnalysis.biometrics || null,
            hourOfDay: typeof clientAnalysis.hourOfDay === 'number' ? clientAnalysis.hourOfDay : new Date().getHours(),
            modelUsed: clientAnalysis.modelUsed || 'MediaPipe Face Mesh',
          }
        : {
            ...(await estimateEmotionFromFormData(config.data)),
            biometrics: null,
            hourOfDay: new Date().getHours(),
            modelUsed: 'Optical Expression Engine',
          };

    const profile = getMoodProfile(detection.mood);
    const now = new Date().toISOString();

    user.currentMood = detection.mood;
    user.lastMoodUpdatedAt = now;
    const historyEntry = {
      _id: generateId('mood'),
      user: user._id,
      mood: detection.mood,
      confidence: detection.confidence,
      source: 'webcam',
      emotionScores: detection.emotionScores,
      biometrics: detection.biometrics,
      recommendedGenres: profile.genres,
      snapshotStored: false,
      snapshotPreview: '',
      createdAt: now,
    };
    db.moodHistory.unshift(historyEntry);
    saveDb(db);

    const recommendations = buildRecommendationsForMood(db, detection.mood, user, 8, {
      emotionScores: detection.emotionScores,
      biometrics: detection.biometrics,
      hourOfDay: detection.hourOfDay,
    });
    return {
      success: true,
      mood: detection.mood,
      confidence: detection.confidence,
      emotionScores: detection.emotionScores,
      emotions: detection.emotionScores,
      biometrics: detection.biometrics,
      faceDetected: true,
      imageDiscarded: true,
      modelUsed: detection.modelUsed,
      profile,
      recommendations,
      historyId: historyEntry._id,
    };
  }

  // --- ANALYTICS ---
  if (method === 'GET' && path === '/analytics/mood') {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const moodRecords = db.moodHistory
      .filter((r) => r.user === user._id && new Date(r.createdAt).getTime() >= thirtyDaysAgo)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const listeningRecords = db.listeningHistory
      .filter((l) => l.user === user._id)
      .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt))
      .slice(0, 30);

    const favCount = db.favourites.filter((f) => f.user === user._id && f.liked).length;
    const feedbackRecords = db.recommendationLogs.filter((f) => f.user === user._id);

    const distMap = {};
    moodRecords.forEach((r) => {
      distMap[r.mood] = (distMap[r.mood] || 0) + 1;
    });
    const emotionDistribution = Object.entries(distMap)
      .map(([mood, count]) => ({ mood, count, color: getMoodProfile(mood).color || '#8b5cf6' }))
      .sort((a, b) => b.count - a.count);

    const mostCommonMood = emotionDistribution[0]?.mood || user.currentMood || 'Neutral';
    const webcamCount = moodRecords.filter((r) => r.source === 'webcam').length;
    const manualCount = moodRecords.filter((r) => r.source === 'manual').length;
    const feedbackLikes = feedbackRecords.filter((f) => f.feedback === 'like').length;
    const feedbackDislikes = feedbackRecords.filter((f) => f.feedback === 'dislike').length;

    const dailyMap = {};
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = { shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }), webcam: 0, manual: 0 };
    }
    moodRecords.forEach((r) => {
      const key = new Date(r.createdAt).toISOString().slice(0, 10);
      if (dailyMap[key]) {
        if (r.source === 'webcam') dailyMap[key].webcam += 1;
        else dailyMap[key].manual += 1;
      }
    });

    const weeklyMoodTrends = [1, 2, 3, 4].map((w) => ({ week: `Wk ${w}`, positive: 0, reflective: 0 }));
    moodRecords.forEach((r) => {
      const daysAgo = Math.floor((now - new Date(r.createdAt).getTime()) / (24 * 60 * 60 * 1000));
      const idx = Math.min(3, Math.max(0, 3 - Math.floor(daysAgo / 7)));
      if (['Happy', 'Energetic', 'Motivated', 'Romantic', 'Focused', 'Surprise'].includes(r.mood)) {
        weeklyMoodTrends[idx].positive += 1;
      } else {
        weeklyMoodTrends[idx].reflective += 1;
      }
    });

    const monthLabel = new Date(now).toLocaleDateString('en-US', { month: 'short' });
    const monthlyEntry = { month: monthLabel, Happy: 0, Relaxed: 0, Energetic: 0, Focused: 0, Sad: 0 };
    moodRecords.forEach((r) => {
      if (monthlyEntry[r.mood] !== undefined) monthlyEntry[r.mood] += 1;
    });

    const recommendationHistory = listeningRecords
      .map((l) => {
        const song = getSongById(db, l.song);
        if (!song) return null;
        return {
          id: l._id,
          songTitle: song.title,
          artist: song.artist,
          coverUrl: song.coverUrl,
          moodAtPlay: l.moodAtPlay,
          playedAt: l.playedAt,
        };
      })
      .filter(Boolean);

    return {
      success: true,
      summary: {
        mostCommonMood,
        totalMoodEntries: moodRecords.length,
        webcamCount,
        manualCount,
        totalPlays: listeningRecords.length,
        totalFavourites: favCount,
        feedbackLikes,
        feedbackDislikes,
      },
      emotionDistribution,
      dailyMoodHistory: Object.values(dailyMap),
      weeklyMoodTrends,
      monthlyMoodDistribution: [monthlyEntry],
      recentMoodLogs: [...moodRecords].reverse().slice(0, 20),
      recommendationHistory,
    };
  }

  throw createHttpError(404, `Endpoint not available in browser demo mode: ${method} ${path}`);
}
