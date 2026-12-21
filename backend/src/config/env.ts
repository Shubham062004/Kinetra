import { logger } from '../utils/logger';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const list = z
    .string()
    .default('')
    .transform((value) =>
        value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
    );
const origin = z.url().refine((value) => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && url.origin === value;
});

const schema = z
    .object({
        NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
        PORT: z.coerce.number().int().min(1).max(65535).default(5000),
        MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/.+/),
        JWT_SECRET: z
            .string()
            .refine((value) => value.trim().length >= 32, 'Must contain at least 32 characters'),
        CORS_ORIGINS: list.pipe(z.array(origin)),
        TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
        GOOGLE_CLIENT_IDS: list,
        GOOGLE_CLIENT_ID: z.string().trim().optional(),
        GEMINI_API_KEY: z.string().trim().optional(),
        GEMINI_MODEL: z
            .string()
            .trim()
            .regex(/^gemini-[a-z0-9.-]+$/)
            .refine((id) => !id.endsWith('-latest'))
            .default('gemini-3.6-flash'),
        RESEND_API_KEY: z.string().trim().optional(),
        MAIL_FROM_EMAIL: z.union([z.email(), z.literal('')]).optional(),
        MAIL_FROM_NAME: z.string().trim().optional(),
    })
    .superRefine((config, context) => {
        if (config.NODE_ENV === 'production' || config.RESEND_API_KEY) {
            for (const key of ['RESEND_API_KEY', 'MAIL_FROM_EMAIL', 'MAIL_FROM_NAME'] as const) {
                if (!config[key])
                    context.addIssue({ code: 'custom', path: [key], message: 'Required for Resend' });
            }
        }
    });

const result = schema.safeParse(process.env);
if (!result.success) {
    for (const issue of result.error.issues) {
        logger.error(
            'Invalid or missing ' +
                issue.path.join('.') +
                (issue.path[0] === 'JWT_SECRET' ? ' (at least 32 characters required)' : ''),
        );
    }
    process.exit(1);
}
export const env = result.data;
