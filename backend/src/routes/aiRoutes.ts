import { validate, schemas } from '../validators';
import express from 'express';
import { handleAIChat, handleGenerateDiet } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware';

import { aiLimits } from '../middleware/rateLimiters';

const router = express.Router();
router.use(protect, ...aiLimits);

router.post('/chat', validate(schemas.chat), handleAIChat);
router.post('/diet/generate', validate(schemas.diet), handleGenerateDiet);

export default router;
