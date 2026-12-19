import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController';
import { protect } from '../middleware/authMiddleware';
import { validate, schemas } from '../validators';

const router = Router();
router.get('/summary', protect, validate(undefined, schemas.activity), getDashboardSummary);
export default router;
