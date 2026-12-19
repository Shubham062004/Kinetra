import { RequestHandler } from 'express';
import { z } from 'zod';

const empty = z.strictObject({});
const text = z.string().trim().min(1).max(150);
const email = z.string().trim().max(254).email().toLowerCase();
const password = z.string().min(1).max(256);
const otp = z.string().regex(/^\d{6}$/);
const measurements = {
    age: z.number().int().min(1).max(130),
    weight: z.number().positive().max(1000),
    height: z.number().positive().max(350),
};
const optionalMeasurements = z.object(measurements).partial().shape;
const nonNegative = z.number().nonnegative().max(1_000_000);
const reps = nonNegative.int();
const nonEmpty = (value: object) => Object.keys(value).length > 0;

export const schemas = {
    register: z.strictObject({ name: text, email, password, ...optionalMeasurements, goal: z.string().max(150).optional() }),
    change: z.strictObject({ currentPassword: password, newPassword: password }),
    login: z.strictObject({ email, password }),
    forgot: z.strictObject({ email }),
    verify: z.strictObject({ email, otp }),
    reset: z.strictObject({ email, otp, newPassword: password }),
    google: z.strictObject({ idToken: z.string().min(1).max(8192) }),
    chat: z.strictObject({ message: z.string().trim().min(1).max(4000) }),
    diet: z.strictObject({ ...measurements, goal: text, preference: text }),
    preferences: z.strictObject({ dietType: text, intermittentFasting: z.boolean() }).partial().refine(nonEmpty),
    profile: z.strictObject({ name: text, ...measurements, fitness_goal: text }).partial().refine(nonEmpty),
    settings: z.strictObject({ darkMode: z.boolean(), notifications: z.boolean() }).partial().refine(nonEmpty),
    search: z.strictObject({ search: z.string().max(150).optional() }),
    start: z.strictObject({ workoutId: text }),
    complete: z.strictObject({ workoutId: text.optional(), duration: nonNegative, reps, calories: nonNegative }),
    session: z.strictObject({
        exerciseName: text, totalReps: reps, duration: nonNegative,
        caloriesBurned: nonNegative, formAccuracy: z.number().min(0).max(100),
    }),
};

export function validate(body: z.ZodType = empty, query: z.ZodType = empty): RequestHandler {
    const schema = z.object({ body, query, params: empty });
    return (req, res, next) => {
        const result = schema.safeParse({ body: req.body ?? {}, query: req.query, params: req.params });
        if (!result.success) {
            const field = result.error.issues[0].path.slice(0, 2).join('.');
            res.status(400).json({ success: false, message: 'Invalid ' + field });
            return;
        }
        req.body = result.data.body;
        next();
    };
}
