import axios from 'axios';
import MoodHistory from '../models/MoodHistory.js';
import User from '../models/User.js';
import Song from '../models/Song.js';
import FavouriteSong from '../models/FavouriteSong.js';
import { getMoodProfile, scoreSongForUser } from '../services/recommendationEngine.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';

const normalizeMoodLabel = (raw) => {
  if (!raw) return 'Neutral';
  const formatted = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  const valid = ['Happy', 'Sad', 'Angry', 'Neutral', 'Surprise', 'Fear', 'Disgust', 'Romantic', 'Energetic', 'Relaxed', 'Motivated', 'Focused'];
  return valid.includes(formatted) ? formatted : 'Neutral';
};

async function buildRecommendationsForMood(mood, user) {
  const candidates = await Song.find({}).limit(120);
  const favs = await FavouriteSong.find({ user: user._id });
  const likedIds = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));

  return candidates
    .map((song) => ({
      ...song.toObject(),
      matchScore: scoreSongForUser({ song, mood, user, likedSongIds: likedIds }),
      isFavourite: likedIds.has(song._id.toString()),
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 8);
}

export const getAiStatus = async (req, res) => {
  if (!AI_SERVICE_URL) {
    return res.json({ reachable: false, model: 'DeepFace (Configure AI_SERVICE_URL)' });
  }
  try {
    const resp = await axios.get(`${AI_SERVICE_URL}/health`, { timeout: 3000 });
    res.json({ reachable: resp.data?.status === 'ok', ...resp.data });
  } catch {
    res.json({ reachable: false, model: 'DeepFace' });
  }
};

export const detectEmotionFromWebcam = async (req, res) => {
  try {
    let imageBase64 = req.body?.imageBase64 || '';
    if (!imageBase64 && req.file?.buffer) {
      imageBase64 = `data:${req.file.mimetype || 'image/jpeg'};base64,${req.file.buffer.toString('base64')}`;
    }

    if (!imageBase64) {
      return res.status(400).json({ message: 'No webcam image frame provided.' });
    }

    if (!AI_SERVICE_URL) {
      return res.status(503).json({
        message: 'AI Emotion Service URL (AI_SERVICE_URL) is not configured yet. Use Manual Mood Selection or deploy ai-service.',
      });
    }

    let aiResult;
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/api/ai/detect-emotion`, { image_base64: imageBase64 }, { timeout: 15000 });
      aiResult = response.data;
    } catch (aiErr) {
      const detail = aiErr.response?.data?.detail || aiErr.message;
      return res.status(503).json({ message: `AI Emotion Service unavailable: ${detail}` });
    }

    const mood = normalizeMoodLabel(aiResult.dominant_emotion);
    const confidencePct = Number(aiResult.confidence || 75);
    const confidenceNormalized = confidencePct > 1 ? confidencePct / 100 : confidencePct;
    const profile = getMoodProfile(mood);

    const saveSnapshot = req.body?.saveSnapshot === 'true' && Boolean(req.user.preferences?.saveWebcamSnapshots);

    await User.findByIdAndUpdate(req.user._id, {
      currentMood: mood,
      lastMoodUpdatedAt: new Date(),
    });

    const historyEntry = await MoodHistory.create({
      user: req.user._id,
      mood,
      confidence: confidenceNormalized,
      source: 'webcam',
      emotionScores: aiResult.emotions || {},
      recommendedGenres: profile.genres,
      snapshotStored: saveSnapshot,
      snapshotPreview: saveSnapshot ? imageBase64 : '',
    });

    const recommendations = await buildRecommendationsForMood(mood, req.user);

    res.json({
      success: true,
      mood,
      confidence: confidenceNormalized,
      emotions: aiResult.emotions || {},
      faceDetected: aiResult.face_detected ?? true,
      modelUsed: aiResult.model_used || 'DeepFace',
      profile,
      recommendations,
      historyId: historyEntry._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const selectManualMood = async (req, res) => {
  try {
    const mood = normalizeMoodLabel(req.body?.mood);
    const note = req.body?.note || '';
    const profile = getMoodProfile(mood);

    await User.findByIdAndUpdate(req.user._id, {
      currentMood: mood,
      lastMoodUpdatedAt: new Date(),
    });

    await MoodHistory.create({
      user: req.user._id,
      mood,
      confidence: 1,
      source: 'manual',
      recommendedGenres: profile.genres,
      note,
    });

    const recommendations = await buildRecommendationsForMood(mood, req.user);
    res.json({ success: true, mood, profile, recommendations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMoodHistory = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const items = await MoodHistory.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit);
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
