import Song from '../models/Song.js';
import FavouriteSong from '../models/FavouriteSong.js';
import ListeningHistory from '../models/ListeningHistory.js';
import RecommendationLog from '../models/RecommendationLog.js';
import Playlist from '../models/Playlist.js';
import { buildMatchReason, getMoodProfile, scoreSongForUser } from '../services/recommendationEngine.js';
import { searchYouTubeByMood } from '../services/youtubeService.js';

async function getCatalogStats() {
  const [totalCatalog, langAgg, allGenres] = await Promise.all([
    Song.estimatedDocumentCount(),
    Song.aggregate([{ $group: { _id: '$language', count: { $sum: 1 } } }]),
    Song.distinct('genres'),
  ]);

  const languageCounts = { All: totalCatalog };
  for (const row of langAgg) {
    if (row._id) languageCounts[row._id] = row.count;
  }
  return { totalCatalog, languageCounts, genres: allGenres.sort() };
}

export const getSongs = async (req, res) => {
  try {
    const { q, search, language, genre, mood } = req.query;
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(Math.max(1, Number(req.query.limit || 60)), 100);
    const filter = {};
    const term = (q || search || '').trim();

    if (language && language !== 'All') {
      if (language === 'Instrumental') filter.$or = [{ language: 'Instrumental' }, { genres: { $regex: /instrumental/i } }];
      else filter.language = language;
    }
    if (genre && genre !== 'All') filter.genres = { $regex: new RegExp(genre, 'i') };
    if (mood && mood !== 'All') filter.moodTags = mood;
    if (term) {
      const rx = new RegExp(term, 'i');
      filter.$and = [...(filter.$and || []), { $or: [{ title: rx }, { artist: rx }, { album: rx }, { language: rx }, { genres: rx }] }];
    }

    const [total, stats, favs] = await Promise.all([
      Song.countDocuments(filter),
      getCatalogStats(),
      FavouriteSong.find({ user: req.user._id }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const songs = await Song.find(filter)
      .sort({ popularity: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const likedSet = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));
    const enriched = songs.map((s) => ({
      ...s.toObject(),
      genre: s.genres?.[0] || 'Music',
      isFavourite: likedSet.has(s._id.toString()),
    }));

    res.json({
      success: true,
      songs: enriched,
      total,
      totalCatalog: stats.totalCatalog,
      page: safePage,
      totalPages,
      languageCounts: stats.languageCounts,
      genres: stats.genres,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecommendations = async (req, res) => {
  try {
    const mood = req.query.mood || req.user.currentMood || 'Happy';
    const language = req.query.language || 'All';
    const genre = req.query.genre || 'All';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(Math.max(1, Number(req.query.limit || 18)), 100);
    const includeYoutube = req.query.youtube === 'true';

    const profile = getMoodProfile(mood);
    if (includeYoutube) await searchYouTubeByMood({ mood, language, maxResults: 4 });

    const queryFilter = {};
    if (language && language !== 'All') {
      if (language === 'Instrumental') queryFilter.$or = [{ language: 'Instrumental' }, { genres: { $regex: /instrumental/i } }];
      else queryFilter.language = language;
    }
    if (genre && genre !== 'All') queryFilter.genres = { $regex: new RegExp(genre, 'i') };

    const [candidates, stats, favs, recentLogs] = await Promise.all([
      Song.find(queryFilter).lean(),
      getCatalogStats(),
      FavouriteSong.find({ user: req.user._id }).lean(),
      RecommendationLog.find({ user: req.user._id, feedback: { $ne: 'none' } }).sort({ recommendedAt: -1 }).lean(),
    ]);

    const likedSongIds = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));
    const feedbackMap = new Map();
    for (const log of recentLogs) {
      const id = log.song.toString();
      if (!feedbackMap.has(id)) feedbackMap.set(id, log.feedback);
    }

    const total = candidates.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    const hourOfDay = new Date().getHours();
    const scoredAll = candidates
      .map((song) => ({
        ...song,
        genre: song.genres?.[0] || 'Music',
        matchScore: scoreSongForUser({ song, mood, hourOfDay, user: req.user, likedSongIds, feedbackMap }),
        matchReason: buildMatchReason({ song, mood, hourOfDay }),
        isFavourite: likedSongIds.has(song._id.toString()),
        userFeedback: feedbackMap.get(song._id.toString()) || 'none',
      }))
      .sort((a, b) => b.matchScore - a.matchScore || (b.popularity || 0) - (a.popularity || 0));

    const pagedSongs = scoredAll.slice(start, start + limit);

    res.json({
      success: true,
      mood,
      profile,
      songs: pagedSongs,
      total,
      totalCatalog: stats.totalCatalog,
      page: safePage,
      totalPages,
      languageCounts: stats.languageCounts,
      genres: stats.genres,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitFeedback = async (req, res) => {
  try {
    const { songId, mood = 'Neutral', feedback } = req.body;
    if (!songId || !['like', 'dislike', 'up', 'down', 'none'].includes(feedback)) {
      return res.status(400).json({ message: 'Valid songId and feedback required.' });
    }
    const normalized = feedback === 'up' ? 'like' : feedback === 'down' ? 'dislike' : feedback;
    await RecommendationLog.findOneAndUpdate(
      { user: req.user._id, song: songId, mood },
      { feedback: normalized, recommendedAt: new Date() },
      { upsert: true, new: true }
    );
    const song = await Song.findById(songId);
    res.json({
      success: true,
      feedback: normalized,
      likesCount: song?.likesCount || 0,
      message: normalized === 'like' ? 'Boosted similar recommendations!' : 'Feedback recorded.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const generateAiPlaylist = async (req, res) => {
  try {
    const mood = req.body.mood || req.user.currentMood || 'Happy';
    const language = req.body.language || '';
    const profile = getMoodProfile(mood);

    const filter =
      language && language !== 'All'
        ? language === 'Instrumental'
          ? { $or: [{ language: 'Instrumental' }, { genres: { $regex: /instrumental/i } }] }
          : { language }
        : {};
    const [candidates, favs] = await Promise.all([
      Song.find(filter),
      FavouriteSong.find({ user: req.user._id }),
    ]);

    const likedSongIds = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));
    const topSongs = candidates
      .map((song) => ({ song, score: scoreSongForUser({ song, mood, user: req.user, likedSongIds }) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((x) => x.song._id);

    const playlist = await Playlist.create({
      user: req.user._id,
      name: `${profile.playlistTitle} (AI)`,
      description: `AI-curated for ${mood} mood • ${profile.genres.slice(0, 3).join(', ')}`,
      moodTag: mood,
      isAiGenerated: true,
      coverGradient: profile.gradient,
      songs: topSongs,
    });

    const populated = await Playlist.findById(playlist._id).populate('songs');
    res.status(201).json({ success: true, playlist: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleFavourite = async (req, res) => {
  try {
    const { songId } = req.params;
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ message: 'Song not found.' });

    const existing = await FavouriteSong.findOne({ user: req.user._id, song: songId });
    if (existing) {
      await FavouriteSong.deleteOne({ _id: existing._id });
      song.likesCount = Math.max(0, (song.likesCount || 1) - 1);
      await song.save();
      return res.json({ success: true, isFavourite: false, message: 'Removed from Favourites.' });
    }

    await FavouriteSong.create({ user: req.user._id, song: songId, liked: true });
    song.likesCount = (song.likesCount || 0) + 1;
    await song.save();
    res.json({ success: true, isFavourite: true, message: 'Added to Favourites!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFavourites = async (req, res) => {
  try {
    const favs = await FavouriteSong.find({ user: req.user._id, liked: true }).populate('song').sort({ addedAt: -1 });
    const songs = favs.filter((f) => f.song).map((f) => ({ ...f.song.toObject(), isFavourite: true }));
    res.json({ success: true, songs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const recordPlay = async (req, res) => {
  try {
    const { songId, moodAtPlay, durationPlayedSeconds = 30 } = req.body;
    if (!songId) return res.status(400).json({ message: 'songId is required.' });
    const entry = await ListeningHistory.create({
      user: req.user._id,
      song: songId,
      moodAtPlay: moodAtPlay || req.user.currentMood || 'Neutral',
      durationPlayedSeconds,
      playedAt: new Date(),
    });
    res.status(201).json({ success: true, entry });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getListeningHistory = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const [history, favs] = await Promise.all([
      ListeningHistory.find({ user: req.user._id }).populate('song').sort({ playedAt: -1 }).limit(limit),
      FavouriteSong.find({ user: req.user._id }),
    ]);
    const likedSet = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));
    const songs = history
      .filter((h) => h.song)
      .map((h) => ({
        ...h.song.toObject(),
        moodAtPlay: h.moodAtPlay,
        playedAt: h.playedAt,
        isFavourite: likedSet.has(h.song._id.toString()),
      }));
    res.json({ success: true, songs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
