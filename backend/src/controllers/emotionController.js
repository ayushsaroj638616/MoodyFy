import axios from 'axios';
import MoodHistory from '../models/MoodHistory.js';
import User from '../models/User.js';
import Song from '../models/Song.js';
import FavouriteSong from '../models/FavouriteSong.js';
import { buildMatchReason, getMoodProfile, scoreSongForUser } from '../services/recommendationEngine.js';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';

const VALID_MOODS = [
  'Happy', 'Excited', 'Romantic', 'Playful', 'Relaxed', 'Calm', 'Focused', 'Thoughtful',
  'Motivated', 'Surprise', 'Sad', 'Angry', 'Fear', 'Disgust', 'Neutral',
];

const normalizeMoodLabel = (raw) => {
  if (!raw) return 'Neutral';
  const formatted = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  return VALID_MOODS.includes(formatted) ? formatted : 'Neutral';
};

async function buildRecommendationsForMood(mood, user, { emotionScores = null, biometrics = null, hourOfDay = new Date().getHours() } = {}) {
  const candidates = await Song.find({}).limit(160);
  const favs = await FavouriteSong.find({ user: user._id });
  const likedIds = new Set(favs.filter((f) => f.liked).map((f) => f.song.toString()));

  return candidates
    .map((song) => ({
      ...song.toObject(),
      matchScore: scoreSongForUser({ song, mood, emotionScores, biometrics, hourOfDay, user, likedSongIds: likedIds }),
      matchReason: buildMatchReason({ song, mood, emotionScores, hourOfDay }),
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
    let clientAnalysis = null;
    if (req.body?.clientAnalysis) {
      try {
        clientAnalysis =
          typeof req.body.clientAnalysis === 'string'
            ? JSON.parse(req.body.clientAnalysis)
            : req.body.clientAnalysis;
      } catch {
        clientAnalysis = null;
      }
    }

    let mood;
    let confidenceNormalized;
    let emotionScores = {};
    let biometrics = null;
    let hourOfDay = new Date().getHours();
    let modelUsed = 'DeepFace';

    if (clientAnalysis && clientAnalysis.mood && clientAnalysis.emotionScores) {
      mood = normalizeMoodLabel(clientAnalysis.mood);
      confidenceNormalized = Number(clientAnalysis.confidence || 0.78);
      emotionScores = clientAnalysis.emotionScores;
      biometrics = clientAnalysis.biometrics || null;
      if (typeof clientAnalysis.hourOfDay === 'number') hourOfDay = clientAnalysis.hourOfDay;
      modelUsed = clientAnalysis.modelUsed || 'MediaPipe Face Mesh';
    } else {
      let imageBase64 = req.body?.imageBase64 || '';
      if (!imageBase64 && req.file?.buffer) {
        imageBase64 = `data:${req.file.mimetype || 'image/jpeg'};base64,${req.file.buffer.toString('base64')}`;
      }

      if (!imageBase64) {
        return res.status(400).json({ message: 'No webcam image frame provided.' });
      }

      if (!AI_SERVICE_URL) {
        return res.status(503).json({
          message: 'AI Emotion Service URL (AI_SERVICE_URL) is not configured yet. Use client expression scan or Manual Mood.',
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

      mood = normalizeMoodLabel(aiResult.dominant_emotion);
      const confidencePct = Number(aiResult.confidence || 75);
      confidenceNormalized = confidencePct > 1 ? confidencePct / 100 : confidencePct;
      emotionScores = aiResult.emotions || {};
      modelUsed = aiResult.model_used || 'DeepFace';
    }

    const profile = getMoodProfile(mood);

    await User.findByIdAndUpdate(req.user._id, {
      currentMood: mood,
      lastMoodUpdatedAt: new Date(),
    });

    const historyEntry = await MoodHistory.create({
      user: req.user._id,
      mood,
      confidence: confidenceNormalized,
      source: 'webcam',
      emotionScores,
      recommendedGenres: profile.genres,
      snapshotStored: false,
      snapshotPreview: '',
    });

    const recommendations = await buildRecommendationsForMood(mood, req.user, {
      emotionScores,
      biometrics,
      hourOfDay,
    });

    res.json({
      success: true,
      mood,
      confidence: confidenceNormalized,
      emotionScores,
      emotions: emotionScores,
      biometrics,
      faceDetected: true,
      modelUsed,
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
