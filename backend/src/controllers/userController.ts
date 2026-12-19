import type { Response } from 'express';
import type { AuthRequest } from '../middleware/authMiddleware';
import * as users from '../services/userService';
import { getActivity } from '../services/workoutService';
import { fail, send } from '../utils/respond';

export async function getProfile(req: AuthRequest, res: Response) {
    const user = await users.getProfile(req.user!.id);
    return user ? send(res, user) : fail(res, 404, 'USER_MISSING', 'User not found');
}

export async function updateProfile(req: AuthRequest, res: Response) {
    const user = await users.updateProfile(req.user!.id, req.body);
    return user ? send(res, user) : fail(res, 404, 'USER_MISSING', 'User not found');
}

export async function getUserStats(req: AuthRequest, res: Response) {
    return send(res, (await getActivity(req.user!.id, 0)).totals);
}

export async function updateSettings(req: AuthRequest, res: Response) {
    const preferences = await users.updateSettings(req.user!.id, req.body.notifications);
    return preferences ? send(res, preferences) : fail(res, 404, 'USER_MISSING', 'User not found');
}

export async function deleteAccount(req: AuthRequest, res: Response) {
    await users.deleteAccount(req.user!.id);
    return send(res, null);
}
