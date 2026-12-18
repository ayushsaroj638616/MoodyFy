import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    artist: { type: String, required: true, trim: true, index: true },
    album: { type: String, default: 'Single', trim: true },
    moodTags: { type: [String], required: true, index: true },
    genres: { type: [String], required: true, index: true },
    language: {
      type: String,
      enum: ['English', 'Hindi', 'Punjabi', 'Haryanvi', 'Marathi', 'Devotional', 'Regional', 'Instrumental'],
      required: true,
      index: true,
    },
    regionalTag: { type: String, default: '' },
    tempo: { type: Number, default: 110 },
    energy: { type: Number, min: 0, max: 1, default: 0.6 },
    valence: { type: Number, min: 0, max: 1, default: 0.6 },
    durationSeconds: { type: Number, default: 210 },
    popularity: { type: Number, min: 0, max: 100, default: 80 },
    coverUrl: { type: String, required: true },
    youtubeId: { type: String, default: '' },
    audioPreviewUrl: { type: String, default: '' },
    source: { type: String, enum: ['curated', 'youtube'], default: 'curated' },
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

songSchema.index({ title: 'text', artist: 'text', genres: 'text' });

export default mongoose.model('Song', songSchema);
