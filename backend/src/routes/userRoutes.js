import express from 'express';
import { getProfile, updateProfile, changePassword, deleteUserData } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.delete('/data', deleteUserData);

export default router;
