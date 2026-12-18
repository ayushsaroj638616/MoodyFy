import mongoose from 'mongoose';

const listeningHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    song: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
    moodAtPlay: { type: String, default: 'Neutral' },
    durationPlayedSeconds: { type: Number, default: 30 },
    playedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('ListeningHistory', listeningHistorySchema);
