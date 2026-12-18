import MoodHistory from '../models/MoodHistory.js';
import ListeningHistory from '../models/ListeningHistory.js';
import FavouriteSong from '../models/FavouriteSong.js';
import RecommendationLog from '../models/RecommendationLog.js';
import { getMoodProfile } from '../services/recommendationEngine.js';

export const getMoodAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [moodRecords, listeningRecords, favCount, feedbackRecords] = await Promise.all([
      MoodHistory.find({ user: userId, createdAt: { $gte: thirtyDaysAgo } }).sort({ createdAt: 1 }),
      ListeningHistory.find({ user: userId }).populate('song').sort({ playedAt: -1 }).limit(30),
      FavouriteSong.countDocuments({ user: userId, liked: true }),
      RecommendationLog.find({ user: userId }),
    ]);

    const distMap = {};
    for (const r of moodRecords) distMap[r.mood] = (distMap[r.mood] || 0) + 1;
    const emotionDistribution = Object.entries(distMap)
      .map(([mood, count]) => ({ mood, count, color: getMoodProfile(mood).color || '#8b5cf6' }))
      .sort((a, b) => b.count - a.count);

    const mostCommonMood = emotionDistribution[0]?.mood || req.user.currentMood || 'Neutral';
    const webcamCount = moodRecords.filter((r) => r.source === 'webcam').length;
    const manualCount = moodRecords.filter((r) => r.source === 'manual').length;
    const feedbackLikes = feedbackRecords.filter((f) => f.feedback === 'like').length;
    const feedbackDislikes = feedbackRecords.filter((f) => f.feedback === 'dislike').length;

    // Last 7 days daily breakdown
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = { shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }), webcam: 0, manual: 0 };
    }
    for (const r of moodRecords) {
      const key = new Date(r.createdAt).toISOString().slice(0, 10);
      if (dailyMap[key]) {
        if (r.source === 'webcam') dailyMap[key].webcam += 1;
        else dailyMap[key].manual += 1;
      }
    }

    // Weekly trends (positive vs reflective)
    const weeklyMoodTrends = [1, 2, 3, 4].map((w) => ({ week: `Wk ${w}`, positive: 0, reflective: 0 }));
    for (const r of moodRecords) {
      const daysAgo = Math.floor((now.getTime() - new Date(r.createdAt).getTime()) / (24 * 60 * 60 * 1000));
      const idx = Math.min(3, Math.max(0, 3 - Math.floor(daysAgo / 7)));
      if (['Happy', 'Energetic', 'Motivated', 'Romantic', 'Focused', 'Surprise'].includes(r.mood)) {
        weeklyMoodTrends[idx].positive += 1;
      } else {
        weeklyMoodTrends[idx].reflective += 1;
      }
    }

    // Monthly mood distribution (current month bucket)
    const monthLabel = now.toLocaleDateString('en-US', { month: 'short' });
    const monthlyEntry = { month: monthLabel, Happy: 0, Relaxed: 0, Energetic: 0, Focused: 0, Sad: 0 };
    for (const r of moodRecords) {
      if (monthlyEntry[r.mood] !== undefined) monthlyEntry[r.mood] += 1;
    }

    const recommendationHistory = listeningRecords
      .filter((l) => l.song)
      .map((l) => ({
        id: l._id,
        songTitle: l.song.title,
        artist: l.song.artist,
        coverUrl: l.song.coverUrl,
        moodAtPlay: l.moodAtPlay,
        playedAt: l.playedAt,
      }));

    res.json({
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
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
