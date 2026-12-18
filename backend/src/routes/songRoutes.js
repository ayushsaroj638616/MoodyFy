import express from 'express';
import { getSongs } from '../controllers/musicController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/', getSongs);

export default router;
