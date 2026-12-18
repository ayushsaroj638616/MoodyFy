import crypto from 'crypto';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

export const formatUserResponse = (user) => ({
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || '',
    bio: user.bio || '',
    currentMood: user.currentMood || 'Neutral',
    lastMoodUpdatedAt: user.lastMoodUpdatedAt,
    createdAt: user.createdAt,
  },
  preferences: {
    preferredLanguages: user.preferences?.preferredLanguages || ['Hindi', 'English'],
    preferredGenres: user.preferences?.preferredGenres || ['Pop', 'Bollywood', 'Lo-fi', 'Indie'],
    saveWebcamSnapshots: Boolean(user.preferences?.saveWebcamSnapshots),
    theme: user.preferences?.theme || 'dark',
  },
});

export const register = async (req, res) => {
  try {
    const { name, email, password, preferredLanguages, preferredGenres } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      preferences: {
        preferredLanguages: Array.isArray(preferredLanguages) && preferredLanguages.length ? preferredLanguages : ['Hindi', 'English'],
        preferredGenres: Array.isArray(preferredGenres) && preferredGenres.length ? preferredGenres : ['Pop', 'Bollywood', 'Lo-fi', 'Indie'],
      },
    });

    const token = generateToken(user._id);
    res.status(201).json({ success: true, token, ...formatUserResponse(user) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = generateToken(user._id);
    res.json({ success: true, token, ...formatUserResponse(user) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  res.json({ success: true, ...formatUserResponse(req.user) });
};

export const guestSession = async (req, res) => {
  try {
    const guestEmail = 'guest@moodify.local';
    let user = await User.findOne({ email: guestEmail });
    if (!user) {
      user = await User.create({
        name: 'Moodify Listener',
        email: guestEmail,
        password: crypto.randomBytes(24).toString('hex'),
        bio: 'Exploring mood-matched music with AI emotion detection.',
        preferences: {
          preferredLanguages: ['Hindi', 'English', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional'],
          preferredGenres: ['Pop', 'Bollywood', 'Punjabi', 'Lo-fi', 'Indie'],
        },
      });
    }
    const token = generateToken(user._id);
    res.json({ success: true, token, ...formatUserResponse(user) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.json({ success: true, message: 'If an account matches this email, reset instructions have been sent.' });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
    const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'no-reply@moodify.ai',
        to: user.email,
        subject: 'Moodify Password Reset',
        html: `<p>Reset your Moodify password (valid 15 min):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    }

    res.json({
      success: true,
      message: 'Password reset link generated.',
      resetUrl,
      token: rawToken,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const token = req.params.token || req.body.token;
    const newPassword = req.body.password || req.body.newPassword;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Valid reset token and new password (min 6 chars) are required.' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
