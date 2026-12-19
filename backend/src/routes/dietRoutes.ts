import { validate, schemas } from '../validators';
import express from 'express';
import { getDietPlan, generateDietPlan, updateDietPreferences } from '../controllers/dietController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/', protect, validate(), getDietPlan);
router.post('/generate', protect, validate(), generateDietPlan);
router.put('/preferences', protect, validate(schemas.preferences), updateDietPreferences);

export default router;
