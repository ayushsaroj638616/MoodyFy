import express from 'express';
import multer from 'multer';
import { detectEmotionFromWebcam, getAiStatus } from '../controllers/emotionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 6 * 1024 * 1024 } });

router.get('/status', getAiStatus);
router.post('/detect', protect, upload.single('image'), detectEmotionFromWebcam);

export default router;
