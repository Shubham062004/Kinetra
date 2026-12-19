import type { Response } from 'express';
import { fail } from './respond';

export class ServiceError extends Error {
    constructor(
        readonly status: number,
        readonly code: string,
        message: string,
        readonly retryAfter?: number,
    ) {
        super(message);
    }
}

export function sendServiceError(response: Response, error: ServiceError) {
    if (error.retryAfter !== undefined) response.set('Retry-After', String(error.retryAfter));
    return fail(response, error.status, error.code, error.message);
}
