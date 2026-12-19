import { Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { AuthRequest } from '../middleware/authMiddleware';
import DietPlan from '../models/DietPlan';
import User from '../models/User';
import { DietPreferences } from '../shared/data';
import { generateDietPlanBody } from '../services/aiService';
import { send, fail } from '../utils/respond';

const amount = z.number().nonnegative();
const generated = z.object({
    calories: amount, protein: amount, carbs: amount, fats: amount,
    meals: z.array(z.object({
        name: z.string().min(1), description: z.string(), calories: amount, protein: amount,
    })).min(1).max(12),
});

const defaults: DietPreferences = { allergies: [], intermittentFasting: false };

export async function getDietPlan(req: AuthRequest, res: Response) {
    const userId = req.user!.id;
    const [user, plan] = await Promise.all([
        User.findById(userId).select('dietPreferences').lean(),
        DietPlan.findOne({ userId, 'meals.name': { $ne: 'AI Generated Meal 1' } })
            .sort({ createdAt: -1, _id: -1 }).lean(),
    ]);
    return send(res, {
        plan: plan ? {
            calories: plan.dailyCalories, protein: plan.protein, carbs: plan.carbs, fats: plan.fats,
            meals: plan.meals.map(({ name, description, calories, protein }) => ({ name, description, calories, protein })),
        } : null,
        preferences: user?.dietPreferences ?? defaults,
    });
}

export async function generateDietPlan(req: AuthRequest, res: Response) {
    if (!env.GEMINI_API_KEY) return fail(res, 503, 'DIET_UNAVAILABLE', 'Diet generation is unavailable.');
    const user = await User.findById(req.user!.id).lean();
    if (!user?.age || !user.height || !user.weight || !user.fitness_goal) {
        return fail(res, 400, 'PROFILE_INCOMPLETE', 'Add your age, height, weight and goal before generating a plan.');
    }
    try {
        const raw = await generateDietPlanBody({
            age: user.age, height: user.height, weight: user.weight, goal: user.fitness_goal,
            preferences: user.dietPreferences ?? defaults,
        });
        const plan = generated.parse(JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi, '')));
        const { calories, ...rest } = plan;
        await DietPlan.create({ userId: user._id, dailyCalories: calories, ...rest });
        return send(res, plan, 201);
    } catch {
        return fail(res, 502, 'DIET_GENERATION_FAILED', 'Could not generate a diet plan. Try again.');
    }
}

export async function updateDietPreferences(req: AuthRequest, res: Response) {
    const user = await User.findByIdAndUpdate(req.user!.id, { $set: { dietPreferences: req.body } }, { returnDocument: 'after' });
    if (!user) return fail(res, 404, 'USER_MISSING', 'User not found');
    return send(res, user.dietPreferences);
}
