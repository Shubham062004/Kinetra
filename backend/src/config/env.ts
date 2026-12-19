import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const list = z.string().default('').transform(value =>
    value.split(',').map(item => item.trim()).filter(Boolean)
);
const origin = z.url().refine(value => {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && url.origin === value;
});

const schema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/.+/),
    JWT_SECRET: z.string().refine(value => value.trim().length >= 32, 'Must contain at least 32 characters'),
    CORS_ORIGINS: list.pipe(z.array(origin)),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(0),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    EMAIL_HOST: z.string().optional(),
    EMAIL_PORT: z.string().optional(),
    EMAIL_USER: z.string().optional(),
    EMAIL_PASS: z.string().optional(),
});

const result = schema.safeParse(process.env);
if (!result.success) {
    for (const issue of result.error.issues) {
        console.error('Invalid or missing ' + issue.path.join('.') +
            (issue.path[0] === 'JWT_SECRET' ? ' (at least 32 characters required)' : ''));
    }
    process.exit(1);
}
export const env = result.data;
