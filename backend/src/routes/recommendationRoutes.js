import express from 'express';
import { getRecommendations, submitFeedback, generateAiPlaylist } from '../controllers/musicController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/', getRecommendations);
router.post('/feedback', submitFeedback);
router.post('/ai-playlist', generateAiPlaylist);

export default router;
