import { validate, schemas } from '../validators';
import express from 'express';
import { getAllWorkouts, getTodayPlan, startWorkout, completeWorkout, saveWorkoutSession } from '../controllers/workoutController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, validate(undefined, schemas.search), getAllWorkouts);
router.get('/today', protect, validate(), getTodayPlan);
router.post('/start', protect, validate(schemas.start), startWorkout);
router.post('/complete', protect, validate(schemas.complete), completeWorkout);
router.post('/session', protect, validate(schemas.session), saveWorkoutSession);

export default router;
