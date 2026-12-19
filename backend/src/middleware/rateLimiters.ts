import rateLimit from 'express-rate-limit';
import { AuthRequest } from './authMiddleware';

const defaults = {
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Try again later.' },
};

export function authLimits() {
    const limits = { ...defaults, windowMs: 15 * 60_000, limit: 5 };
    return [
        rateLimit(limits),
        rateLimit({
            ...limits,
            skip: req => typeof req.body?.email !== 'string' || req.body.email.length > 320,
            keyGenerator: req => req.body.email.trim().toLowerCase(),
        }),
    ];
}

function aiLimit(windowMs: number, limit: number) {
    return rateLimit({
        ...defaults, windowMs, limit,
        keyGenerator: (req: AuthRequest) => req.user!.id,
    });
}

export const aiLimits = [aiLimit(60_000, 10), aiLimit(86_400_000, 100)];
