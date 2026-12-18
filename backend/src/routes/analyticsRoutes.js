import express from 'express';
import { getMoodAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/mood', getMoodAnalytics);

export default router;
