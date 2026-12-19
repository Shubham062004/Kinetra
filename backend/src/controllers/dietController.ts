import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import DietPlan from '../models/DietPlan';
import User from '../models/User';
import { DietPreferences } from '../shared/data';
import { aiFailure, requireKey } from '../services/gemini';
import { generateMeals, targetsFor } from '../services/mealService';
import { send, fail } from '../utils/respond';

const defaults: DietPreferences = { allergies: [], intermittentFasting: false };
const cooldown = 60 * 60_000;

function latest(userId: string) {
    return DietPlan.findOne({ userId, 'meals.0': { $exists: true },
        'meals.name': { $not: /^AI Generated Meal/i } }).sort({ createdAt: -1, _id: -1 }).lean();
}

async function snapshot(userId: string) {
    const [user, plan] = await Promise.all([
        User.findById(userId).select('dietPreferences').lean(), latest(userId),
    ]);
    return {
        plan: plan ? {
            calories: plan.dailyCalories, protein: plan.protein, carbs: plan.carbs, fats: plan.fats,
            meals: plan.meals.map(({ name, description, calories, protein }) => ({ name, description, calories, protein })),
            supplements: plan.supplements ?? [], generatedAt: plan.createdAt.toISOString(),
        } : null,
        preferences: user?.dietPreferences ?? defaults,
        nextGenerationAt: plan ? new Date(plan.createdAt.getTime() + cooldown).toISOString() : null,
    };
}

export async function getDietPlan(req: AuthRequest, res: Response) {
    return send(res, await snapshot(req.user!.id));
}

export async function generateDietPlan(req: AuthRequest, res: Response) {
    const userId = req.user!.id;
    const lock = new Date(Date.now() + 90_000);
    try {
        requireKey();
        // Atomically serialize requests across server instances. Expire a lock after a process crash.
        const user = await User.findOneAndUpdate({
            _id: userId, $or: [{ dietLockUntil: { $exists: false } }, { dietLockUntil: { $lte: new Date() } }],
        }, { $set: { dietLockUntil: lock } }, { returnDocument: 'after' })
            .select('age weight height fitness_goal dietPreferences').lean();
        if (!user) return fail(res, 409, 'DIET_BUSY', 'A plan is already being generated. Please wait.');
        try {
            const plan = await latest(userId);
            const remaining = plan ? plan.createdAt.getTime() + cooldown - Date.now() : 0;
            if (remaining > 0) {
                res.set('Retry-After', String(Math.ceil(remaining / 1000)));
                return fail(res, 429, 'DIET_COOLDOWN', 'Regenerate in ' + Math.ceil(remaining / 60_000) + ' min.');
            }
            const preferences = user.dietPreferences ?? defaults;
            const target = targetsFor(user, preferences);
            const { meals } = await generateMeals(target, preferences);
            if (!await User.exists({ _id: userId, dietLockUntil: lock })) {
                return fail(res, 409, 'DIET_CHANGED', 'Your account changed. Please try again.');
            }
            const { calories, ...macros } = target;
            await DietPlan.create({
                userId, dailyCalories: calories, ...macros, meals, supplements: [],
                dietType: preferences.dietType, intermittentFasting: preferences.intermittentFasting,
            });
        } finally {
            await User.updateOne({ _id: userId, dietLockUntil: lock }, { $unset: { dietLockUntil: 1 } });
        }
        return send(res, await snapshot(userId), 201);
    } catch (error) {
        return aiFailure(res, error);
    }
}

export async function updateDietPreferences(req: AuthRequest, res: Response) {
    const user = await User.findByIdAndUpdate(req.user!.id, {
        $set: { dietPreferences: req.body },
    }, { returnDocument: 'after', runValidators: true });
    if (!user) return fail(res, 404, 'USER_MISSING', 'User not found');
    return send(res, user.dietPreferences);
}
