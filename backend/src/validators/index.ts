import { RequestHandler } from 'express';
import { z } from 'zod';
import { fail } from '../utils/respond';

const empty = z.strictObject({});
const text = z.string().trim().min(1).max(150);
const email = z.string().trim().max(254).email();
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
    register: z.strictObject({
        name: text,
        email,
        password,
        ...optionalMeasurements,
        goal: z.string().max(150).optional(),
    }),
    change: z.strictObject({ currentPassword: password, newPassword: password }),
    login: z.strictObject({ email, password }),
    forgot: z.strictObject({ email }),
    verify: z.strictObject({ email, otp }),
    reset: z.strictObject({ email, otp, newPassword: password }),
    google: z.strictObject({ idToken: z.string().min(1).max(8192) }),
    chat: z.strictObject({
        message: z.string().trim().min(1).max(1000),
        history: z
            .array(
                z.strictObject({
                    role: z.enum(['user', 'assistant']),
                    content: z.string().trim().min(1).max(1000),
                }),
            )
            .max(10)
            .default([]),
        offset: z.int().min(-720).max(840).optional(),
    }),
    preferences: z.strictObject({
        dietType: text.optional(),
        allergies: z.array(text).max(30),
        intermittentFasting: z.boolean(),
        equationSex: z.enum(['female', 'male']).optional(),
        activity: z.enum(['low', 'light', 'moderate', 'high']).optional(),
    }),
    profile: z
        .strictObject({
            name: text,
            ...measurements,
            primaryGoal: text,
            weeklyCommitment: z.number().int().min(1).max(7),
        })
        .partial()
        .refine(nonEmpty),
    settings: z.strictObject({ notifications: z.boolean() }),
    catalog: z.strictObject({
        search: z.string().max(150).optional(),
        offset: z.coerce.number().int().min(0).max(100_000).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
    health: z.strictObject({ deep: z.literal('1').optional() }),
    history: z.strictObject({
        limit: z.coerce.number().int().min(1).max(100).optional(),
        cursor: z
            .string()
            .regex(/^[a-f0-9]{24}$/i)
            .optional(),
    }),
    activity: z.strictObject({ offset: z.coerce.number().int().min(-720).max(840).optional() }),
    session: z.strictObject({
        exerciseId: text,
        requestId: z.uuid(),
        totalReps: reps,
        completedAt: z.iso.datetime().optional(),
        durationSeconds: z.number().int().positive().max(86_400),
        formScore: z.number().min(0).max(100).nullable(),
    }),
};

export function validate(body: z.ZodType = empty, query: z.ZodType = empty): RequestHandler {
    const schema = z.object({ body, query, params: empty });
    return (req, res, next) => {
        const result = schema.safeParse({ body: req.body ?? {}, query: req.query, params: req.params });
        if (!result.success) {
            const field = result.error.issues[0].path.slice(0, 2).join('.');
            fail(res, 400, 'INVALID_REQUEST', 'Invalid ' + field);
            return;
        }
        req.body = result.data.body;
        next();
    };
}
