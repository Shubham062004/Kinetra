import { z } from 'zod';
import type { Response } from 'express';
import { env } from '../config/env';
import { fail } from '../utils/respond';

import { ServiceError, sendServiceError } from '../utils/serviceError';

export class AiError extends ServiceError {}

export function aiFailure(res: Response, error: unknown) {
    if (error instanceof ServiceError) return sendServiceError(res, error);
    return fail(res, 502, 'AI_UNAVAILABLE', 'The AI service is unavailable. Try again shortly.');
}

export function requireKey() {
    if (!env.GEMINI_API_KEY) {
        throw new AiError(503, 'AI_NOT_CONFIGURED', 'AI is not set up. The server needs a Gemini API key.');
    }
    return env.GEMINI_API_KEY;
}

const envelope = z.object({
    status: z.literal('completed'),
    steps: z.array(z.object({ type: z.string(), content: z.unknown().optional() })),
});
const parts = z.array(z.object({ type: z.string(), text: z.string().optional() }));

// Project the same validation schema onto Gemini's supported JSON Schema subset.
function modelSchema(schema: z.ZodType) {
    const definition = z.toJSONSchema(schema, { target: 'draft-7', io: 'input' });
    return JSON.parse(
        JSON.stringify(definition, (key, value) => {
            if (['$schema', 'minLength', 'maxLength', 'pattern'].includes(key)) return undefined;
            if (value && typeof value === 'object' && 'exclusiveMinimum' in value) {
                // Gemini accepts inclusive bounds. Zod enforces the stricter check on return.
                const { exclusiveMinimum, ...rest } = value;
                return { ...rest, minimum: exclusiveMinimum };
            }
            if (value && typeof value === 'object' && 'const' in value) {
                const { const: literal, ...rest } = value;
                return { ...rest, enum: [literal] };
            }
            return value;
        }),
    );
}

function providerError(status: number, detail: string) {
    if (status === 429 || detail.includes('RESOURCE_EXHAUSTED')) {
        return new AiError(429, 'AI_QUOTA', 'The AI request limit has been reached. Please try again later.');
    }
    if (status === 401 || status === 403 || /API_KEY|API key/i.test(detail)) {
        return new AiError(
            503,
            'AI_KEY_INVALID',
            'The Gemini API key needs attention. Contact the app owner.',
        );
    }
    if (status === 404) return new AiError(503, 'AI_MODEL', 'The selected AI model is unavailable.');
    return new AiError(502, 'AI_UNAVAILABLE', 'Could not reach the AI service. Please retry.');
}

export async function generate<T>(
    system: string,
    input: string,
    schema: z.ZodType<T>,
    fallback?: T,
): Promise<T> {
    const key = requireKey();
    const response_format = { type: 'text', mime_type: 'application/json', schema: modelSchema(schema) };
    let retryNote = '';
    for (let attempt = 0; attempt < 2; attempt++) {
        const signal = AbortSignal.timeout(20_000);
        try {
            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
                method: 'POST',
                signal,
                headers: {
                    'Content-Type': 'application/json',
                    'x-goog-api-key': key,
                    'Api-Revision': '2026-05-20',
                },
                body: JSON.stringify({
                    model: env.GEMINI_MODEL,
                    store: false,
                    system_instruction: system + retryNote,
                    input,
                    response_format,
                }),
            });
            if (!response.ok) {
                const error = providerError(response.status, await response.text());
                if (!attempt && response.status >= 500 && error.code === 'AI_UNAVAILABLE') continue;
                throw error;
            }
            const result = envelope.safeParse(await response.json());
            if (result.success) {
                const output = result.data.steps.filter((step) => step.type === 'model_output').at(-1);
                const content = parts.safeParse(output?.content);
                if (content.success) {
                    const text = content.data
                        .filter((part) => part.type === 'text')
                        .map((part) => part.text)
                        .join('');
                    const parsed = schema.safeParse(JSON.parse(text));
                    if (parsed.success) return parsed.data;
                }
            }
        } catch (error) {
            if (error instanceof AiError) throw error;
            if (!(error instanceof SyntaxError)) {
                if (!attempt) continue;
                if (signal.aborted)
                    throw new AiError(504, 'AI_TIMEOUT', 'The AI took too long. Please retry.');
                throw providerError(502, '');
            }
        }
        retryNote =
            '\nThe previous result failed validation. Recheck all constraints and return only the required JSON.';
    }
    if (fallback !== undefined) return fallback;
    throw new AiError(
        502,
        'AI_INVALID_PLAN',
        'The meal plan did not meet your targets or preferences. Please retry.',
    );
}
