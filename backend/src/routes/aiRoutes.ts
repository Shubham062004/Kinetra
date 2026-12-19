import express from 'express';
import { handleAIChat, handleGenerateDiet } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware';

import { aiLimits } from '../middleware/rateLimiters';

const router = express.Router();
router.use(protect, ...aiLimits);

router.post('/chat', handleAIChat as any);
router.post('/diet/generate', handleGenerateDiet as any);

export default router;
