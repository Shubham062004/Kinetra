import { validate } from '../validators';
import express from 'express';
import { getDashboardSummary, getQuickWorkouts } from '../controllers/dashboardController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/summary', protect, validate(), getDashboardSummary);
router.get('/quick-workouts', protect, validate(), getQuickWorkouts);

export default router;
