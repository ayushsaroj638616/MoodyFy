import mongoose from 'mongoose';

const moodHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mood: {
      type: String,
      required: true,
      enum: [
        'Happy',
        'Excited',
        'Romantic',
        'Playful',
        'Relaxed',
        'Calm',
        'Focused',
        'Thoughtful',
        'Motivated',
        'Surprise',
        'Sad',
        'Angry',
        'Fear',
        'Disgust',
        'Neutral',
      ],
      index: true,
    },
    confidence: { type: Number, min: 0, max: 1, default: 1 },
    source: { type: String, enum: ['webcam', 'manual'], required: true },
    emotionScores: { type: Map, of: Number, default: {} },
    recommendedGenres: { type: [String], default: [] },
    note: { type: String, default: '' },
    snapshotStored: { type: Boolean, default: false },
    snapshotPreview: { type: String, default: '' },
    detectedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('MoodHistory', moodHistorySchema);
