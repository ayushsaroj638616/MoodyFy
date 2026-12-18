import mongoose from 'mongoose';

let cachedPromise = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    if (process.env.VERCEL) {
      return null;
    }
    // Local fallback
    const localUri = 'mongodb://127.0.0.1:27017/moodify';
    if (mongoose.connection.readyState === 1) return mongoose.connection;
    return mongoose.connect(localUri);
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose.connect(uri).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }
  return cachedPromise;
};

export default connectDB;
