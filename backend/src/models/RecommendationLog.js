import mongoose from 'mongoose';

const recommendationLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    song: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
    mood: { type: String, required: true },
    matchScore: { type: Number, default: 90 },
    feedback: { type: String, enum: ['none', 'like', 'dislike'], default: 'none' },
    recommendedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('RecommendationLog', recommendationLogSchema);
