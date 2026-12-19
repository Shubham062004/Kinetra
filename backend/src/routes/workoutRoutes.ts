import { Router } from 'express';
import { activity, history, listExercises, saveSession } from '../controllers/workoutController';
import { protect } from '../middleware/authMiddleware';
import { schemas, validate } from '../validators';

const router = Router();
router.use(protect);
router.get('/', validate(undefined, schemas.catalog), listExercises);
router.get('/history', validate(undefined, schemas.history), history);
router.get('/activity', validate(undefined, schemas.activity), activity);
router.post('/session', validate(schemas.session), saveSession);

export default router;
