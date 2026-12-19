import User from '../models/User';
import WorkoutSession from '../models/WorkoutSession';
import DietPlan from '../models/DietPlan';
import UserStats from '../models/UserStats';
import type { Profile } from '../shared/data';
import type { schemas } from '../validators';
import type { z } from 'zod';

export function profile(
    user: Pick<
        import('../models/User').IUser,
        | '_id'
        | 'name'
        | 'email'
        | 'age'
        | 'weight'
        | 'height'
        | 'fitness_goal'
        | 'weeklyCommitment'
        | 'preferences'
    >,
): Profile {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        age: user.age,
        weight: user.weight,
        height: user.height,
        primaryGoal: user.fitness_goal,
        weeklyCommitment: user.weeklyCommitment,
        preferences: { notifications: user.preferences?.notifications ?? true },
    };
}

export async function getProfile(id: string) {
    const user = await User.findById(id).lean();
    return user ? profile(user) : null;
}

export async function updateProfile(id: string, input: z.infer<typeof schemas.profile>) {
    const { primaryGoal, ...fields } = input;
    const changes = primaryGoal === undefined ? fields : { ...fields, fitness_goal: primaryGoal };
    const user = await User.findByIdAndUpdate(id, { $set: changes }, { returnDocument: 'after' }).lean();
    return user ? profile(user) : null;
}

export async function updateSettings(id: string, notifications: boolean) {
    const user = await User.findByIdAndUpdate(
        id,
        {
            $set: { 'preferences.notifications': notifications },
            $unset: { 'preferences.darkMode': 1 },
        },
        { returnDocument: 'after', strict: false },
    )
        .select('preferences')
        .lean();
    return user ? { notifications: user.preferences?.notifications ?? true } : null;
}

export async function deleteAccount(userId: string) {
    await WorkoutSession.deleteMany({ userId });
    await UserStats.deleteMany({ userId });
    await DietPlan.deleteMany({ userId });
    await User.deleteOne({ _id: userId });
}
