import type { Response } from 'express';
import type { AuthRequest } from '../middleware/authMiddleware';
import { coachForUser } from '../services/aiService';
import { aiFailure } from '../services/gemini';
import { send } from '../utils/respond';

export async function handleAIChat(req: AuthRequest, res: Response) {
    try {
        return send(res, await coachForUser(req.user!.id, req.body));
    } catch (error) {
        return aiFailure(res, error);
    }
}
