import { Router } from 'express';
import { handleAIChat } from '../controllers/aiController';
import { generateDietPlan } from '../controllers/dietController';
import { protect } from '../middleware/authMiddleware';
import { aiLimits } from '../middleware/rateLimiters';
import { schemas, validate } from '../validators';

const router = Router();
router.use(protect, ...aiLimits);
router.post('/chat', validate(schemas.chat), handleAIChat);
router.post('/diet/generate', validate(), generateDietPlan);
export default router;
