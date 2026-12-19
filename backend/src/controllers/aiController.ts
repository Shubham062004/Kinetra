import { Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { generateChatResponse } from '../services/aiService';
import { fail, send } from '../utils/respond';

const workout = z.array(z.object({ exercise: z.string(), sets: z.number(), reps: z.number() }));
const diet = z.array(z.object({ meal: z.string(), calories: z.number() }));

export async function handleAIChat(req: Request, res: Response) {
    if (!env.GEMINI_API_KEY) return fail(res, 503, 'AI_UNAVAILABLE', 'AI coaching is unavailable.');
    try {
        const response = await generateChatResponse(req.body.message);
        const block = response.match(/\{[\s\S]*\}/);
        let workoutPlan: z.infer<typeof workout> = [];
        let dietPlan: z.infer<typeof diet> = [];
        let message = response.trim();
        if (block) {
            try {
                const parsed = JSON.parse(block[0]);
                if (parsed.type === 'workout_plan') workoutPlan = workout.parse(parsed.plan);
                if (parsed.type === 'diet_plan') dietPlan = diet.parse(parsed.plan);
                if (workoutPlan.length || dietPlan.length) message = response.replace(block[0], '').trim();
            } catch {
                // Plain-text replies may contain braces.
            }
        }
        return send(res, { message, workoutPlan, dietPlan });
    } catch {
        return fail(res, 502, 'AI_FAILED', 'Could not reach the AI coach.');
    }
}
