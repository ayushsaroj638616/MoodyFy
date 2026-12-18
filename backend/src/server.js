import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import connectDB from './config/db.js';
import { seedSongsIfEmpty } from './seeds/seedSongs.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import emotionRoutes from './routes/emotionRoutes.js';
import moodRoutes from './routes/moodRoutes.js';
import songRoutes from './routes/songRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import favouriteRoutes from './routes/favouriteRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import playlistRoutes from './routes/playlistRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    const conn = await connectDB();
    if (conn) dbStatus = 'connected';
    else if (process.env.VERCEL && !process.env.MONGO_URI) dbStatus = 'unconfigured';
  } catch (err) {
    dbStatus = `error: ${err.message}`;
  }
  res.json({
    success: true,
    service: 'Moodify Backend API',
    database: dbStatus,
    aiServiceConfigured: Boolean(process.env.AI_SERVICE_URL),
    timestamp: new Date().toISOString(),
  });
});

let seededOnce = false;
app.use('/api', async (req, res, next) => {
  if (req.path === '/health' || req.path === '/emotion/status') return next();
  try {
    const conn = await connectDB();
    if (!conn) {
      return res.status(503).json({
        success: false,
        message: 'Database not configured. Add MONGO_URI (MongoDB Atlas) in Vercel Environment Variables.',
      });
    }
    if (!seededOnce) {
      await seedSongsIfEmpty();
      seededOnce = true;
    }
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: `Database connection error: ${error.message}`,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/emotion', emotionRoutes);
app.use('/api/moods', moodRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

if (!process.env.VERCEL) {
  (async () => {
    await connectDB();
    await seedSongsIfEmpty();
    seededOnce = true;
    app.listen(PORT, () => {
      console.log(`Moodify Backend running on http://localhost:${PORT}`);
    });
  })();
}

export default app;
