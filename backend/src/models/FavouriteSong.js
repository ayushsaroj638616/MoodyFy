import mongoose from 'mongoose';

const favouriteSongSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    song: { type: mongoose.Schema.Types.ObjectId, ref: 'Song', required: true },
    liked: { type: Boolean, default: true },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

favouriteSongSchema.index({ user: 1, song: 1 }, { unique: true });

export default mongoose.model('FavouriteSong', favouriteSongSchema);
