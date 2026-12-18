import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Playlist name is required'], trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 300 },
    moodTag: { type: String, default: 'Mixed' },
    isAiGenerated: { type: Boolean, default: false },
    coverGradient: { type: String, default: 'from-violet-600 via-indigo-600 to-cyan-500' },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  },
  { timestamps: true }
);

export default mongoose.model('Playlist', playlistSchema);
