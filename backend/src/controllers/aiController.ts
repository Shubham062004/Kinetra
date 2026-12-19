import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import User from '../models/User';
import { coach } from '../services/aiService';
import { aiFailure, requireKey } from '../services/gemini';
import { getActivity } from '../services/workoutService';
import { fail, send } from '../utils/respond';

export async function handleAIChat(req: AuthRequest, res: Response) {
    try {
        requireKey();
        const [user, stats] = await Promise.all([
            User.findById(req.user!.id).select('age weight height fitness_goal dietPreferences').lean(),
            getActivity(req.user!.id, req.body.offset ?? 0),
        ]);
        if (!user) return fail(res, 404, 'USER_MISSING', 'User not found.');
        const preferences = user.dietPreferences;
        return send(res, await coach(req.body, {
            age: user.age, weight: user.weight, height: user.height, goal: user.fitness_goal,
            dietType: preferences?.dietType, allergies: preferences?.allergies ?? [],
            intermittentFasting: preferences?.intermittentFasting ?? false,
            recentWeek: stats.week, streak: stats.streak,
        }));
    } catch (error) {
        return aiFailure(res, error);
    }
}
