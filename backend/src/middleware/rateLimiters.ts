import rateLimit, { Options } from 'express-rate-limit';
import { fail } from '../utils/respond';
import { AuthRequest } from './authMiddleware';

const defaults: Partial<Options> = {
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => { fail(res, 429, 'RATE_LIMITED', 'Too many requests. Try again later.'); },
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
