import express from 'express';
import { selectManualMood, getMoodHistory } from '../controllers/emotionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.post('/manual', selectManualMood);
router.get('/history', getMoodHistory);

export default router;
