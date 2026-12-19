import type { Response } from 'express';
import type { AuthRequest } from '../middleware/authMiddleware';
import * as diet from '../services/dietService';
import { aiFailure } from '../services/gemini';
import { send, fail } from '../utils/respond';

export async function getDietPlan(req: AuthRequest, res: Response) {
    return send(res, await diet.snapshot(req.user!.id));
}

export async function generateDietPlan(req: AuthRequest, res: Response) {
    try {
        return send(res, await diet.generateDietPlan(req.user!.id), 201);
    } catch (error) {
        return aiFailure(res, error);
    }
}

export async function updateDietPreferences(req: AuthRequest, res: Response) {
    const preferences = await diet.updateDietPreferences(req.user!.id, req.body);
    return preferences ? send(res, preferences) : fail(res, 404, 'USER_MISSING', 'User not found');
}
