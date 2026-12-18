import express from 'express';
import { getListeningHistory, recordPlay } from '../controllers/musicController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/', getListeningHistory);
router.post('/', recordPlay);

export default router;
