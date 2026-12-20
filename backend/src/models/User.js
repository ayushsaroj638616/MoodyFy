import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Full name is required'], trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, default: 'Music lover exploring AI-curated vibes.', maxlength: 240 },
    preferences: {
      preferredLanguages: {
        type: [String],
        enum: ['English', 'Hindi', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional', 'Regional', 'Instrumental'],
        default: ['Hindi', 'English'],
      },
      preferredGenres: { type: [String], default: ['Pop', 'Bollywood', 'Lo-fi', 'Indie'] },
      saveWebcamSnapshots: { type: Boolean, default: false },
      theme: { type: String, enum: ['dark', 'light', 'snowy'], default: 'snowy' },
    },
    currentMood: { type: String, default: 'Neutral' },
    lastMoodUpdatedAt: { type: Date, default: null },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
