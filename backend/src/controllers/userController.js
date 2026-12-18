import User from '../models/User.js';
import MoodHistory from '../models/MoodHistory.js';
import ListeningHistory from '../models/ListeningHistory.js';
import FavouriteSong from '../models/FavouriteSong.js';
import Playlist from '../models/Playlist.js';
import RecommendationLog from '../models/RecommendationLog.js';
import { formatUserResponse } from './authController.js';

export const getProfile = async (req, res) => {
  res.json({ success: true, ...formatUserResponse(req.user) });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, bio, avatarUrl, preferredLanguages, preferredGenres, saveWebcamSnapshots, theme } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
    if (Array.isArray(preferredLanguages)) user.preferences.preferredLanguages = preferredLanguages;
    if (Array.isArray(preferredGenres)) user.preferences.preferredGenres = preferredGenres;
    if (typeof saveWebcamSnapshots === 'boolean') user.preferences.saveWebcamSnapshots = saveWebcamSnapshots;
    if (theme === 'dark' || theme === 'light') user.preferences.theme = theme;

    await user.save();
    res.json({ success: true, ...formatUserResponse(user), message: 'Profile and preferences updated.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Provide current password and new password (min 6 characters).' });
    }
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUserData = async (req, res) => {
  try {
    const scope = req.body?.scope || 'mood_history';
    const userId = req.user._id;

    if (scope === 'mood_history') {
      await MoodHistory.deleteMany({ user: userId });
      await User.findByIdAndUpdate(userId, { currentMood: 'Neutral' });
      return res.json({ success: true, message: 'Mood history cleared.' });
    }
    if (scope === 'listening_history') {
      await ListeningHistory.deleteMany({ user: userId });
      return res.json({ success: true, message: 'Listening history cleared.' });
    }
    if (scope === 'all_activity') {
      await Promise.all([
        MoodHistory.deleteMany({ user: userId }),
        ListeningHistory.deleteMany({ user: userId }),
        RecommendationLog.deleteMany({ user: userId }),
      ]);
      await User.findByIdAndUpdate(userId, { currentMood: 'Neutral' });
      return res.json({ success: true, message: 'All activity history cleared.' });
    }
    if (scope === 'account') {
      await Promise.all([
        MoodHistory.deleteMany({ user: userId }),
        ListeningHistory.deleteMany({ user: userId }),
        FavouriteSong.deleteMany({ user: userId }),
        Playlist.deleteMany({ user: userId }),
        RecommendationLog.deleteMany({ user: userId }),
        User.findByIdAndDelete(userId),
      ]);
      return res.json({ success: true, message: 'Account and all associated data deleted.' });
    }

    res.status(400).json({ message: 'Invalid deletion scope.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
