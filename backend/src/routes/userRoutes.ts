import { validate, schemas } from '../validators';
import express from 'express';
import { getProfile, updateProfile, getUserStats, updateSettings, deleteAccount } from '../controllers/userController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/profile', protect, validate(), getProfile);
router.put('/profile', protect, validate(schemas.profile), updateProfile);
router.get('/stats', protect, validate(), getUserStats);
router.patch('/settings', protect, validate(schemas.settings), updateSettings);
router.delete('/', protect, validate(), deleteAccount);

export default router;
