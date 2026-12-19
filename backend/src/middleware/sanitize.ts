import { fail } from '../utils/respond';
import { RequestHandler } from 'express';

export function hasUnsafeKeys(value: unknown, depth = 0): boolean {
    if (!value || typeof value !== 'object') return false;
    if (depth > 32) return true;
    return Object.entries(value).some(
        ([key, nested]) =>
            /[.$[\]]/.test(key) ||
            ['__proto__', 'prototype', 'constructor'].includes(key) ||
            hasUnsafeKeys(nested, depth + 1),
    );
}

export const sanitize: RequestHandler = (req, res, next) => {
    if (hasUnsafeKeys(req.body) || hasUnsafeKeys(req.query) || hasUnsafeKeys(req.params)) {
        fail(res, 400, 'INVALID_REQUEST', 'Invalid request keys');
        return;
    }
    next();
};
