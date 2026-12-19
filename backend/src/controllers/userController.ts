import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import User, { IUser } from '../models/User';
import WorkoutSession from '../models/WorkoutSession';
import DietPlan from '../models/DietPlan';
import UserStats from '../models/UserStats';
import { Profile } from '../shared/data';
import { fail, send } from '../utils/respond';
import { getActivity } from '../services/workoutService';

export function profile(user: IUser): Profile {
    return {
        id: user._id.toString(), name: user.name, email: user.email,
        age: user.age, weight: user.weight, height: user.height,
        primaryGoal: user.fitness_goal, weeklyCommitment: user.weeklyCommitment,
        preferences: { notifications: user.preferences?.notifications ?? true },
    };
}

export async function getProfile(req: AuthRequest, res: Response) {
    const user = await User.findById(req.user!.id);
    return user ? send(res, profile(user)) : fail(res, 404, 'USER_MISSING', 'User not found');
}

export async function updateProfile(req: AuthRequest, res: Response) {
    const { primaryGoal, ...fields } = req.body;
    const changes = primaryGoal === undefined ? fields : { ...fields, fitness_goal: primaryGoal };
    const user = await User.findByIdAndUpdate(req.user!.id, { $set: changes }, { returnDocument: 'after' });
    return user ? send(res, profile(user)) : fail(res, 404, 'USER_MISSING', 'User not found');
}

export async function getUserStats(req: AuthRequest, res: Response) {
    return send(res, (await getActivity(req.user!.id, 0)).totals);
}

export async function updateSettings(req: AuthRequest, res: Response) {
    const user = await User.findByIdAndUpdate(req.user!.id, {
        $set: { 'preferences.notifications': req.body.notifications },
        $unset: { 'preferences.darkMode': 1 },
    }, { returnDocument: 'after', strict: false });
    if (!user) return fail(res, 404, 'USER_MISSING', 'User not found');
    return send(res, profile(user).preferences);
}

export async function deleteAccount(req: AuthRequest, res: Response) {
    const userId = req.user!.id;
    await WorkoutSession.deleteMany({ userId });
    await UserStats.deleteMany({ userId });
    await DietPlan.deleteMany({ userId });
    await User.deleteOne({ _id: userId });
    return send(res, null);
}
