import { validate } from '../validators';
import express from 'express';
import { getWeeklyProgress, getCaloriesBurned } from '../controllers/progressController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/weekly', protect, validate(), getWeeklyProgress);
router.get('/calories', protect, validate(), getCaloriesBurned);

export default router;
