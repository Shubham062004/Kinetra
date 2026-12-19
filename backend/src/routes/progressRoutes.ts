import { Router } from 'express';
import { getWeeklyProgress } from '../controllers/progressController';
import { protect } from '../middleware/authMiddleware';
import { validate, schemas } from '../validators';

const router = Router();
router.get('/weekly', protect, validate(undefined, schemas.activity), getWeeklyProgress);
export default router;
