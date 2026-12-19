import { env } from './config/env';

import express, { Express, Request, Response, NextFunction } from 'express';
import { sanitize } from './middleware/sanitize';
import { validate, schemas } from './validators';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import workoutRoutes from './routes/workoutRoutes';
import aiRoutes from './routes/aiRoutes';
import progressRoutes from './routes/progressRoutes';
import dietRoutes from './routes/dietRoutes';
import mongoose from 'mongoose';
import { fail, send } from './utils/respond';
import { ServiceError, sendServiceError } from './utils/serviceError';

export function createApp() {
    const app: Express = express();
    app.set('trust proxy', env.TRUST_PROXY_HOPS);

    app.use(helmet());
    app.use(compression());
    app.use((req, res, next) => {
        const origin = req.get('Origin');
        if (origin !== undefined && !env.CORS_ORIGINS.includes(origin)) {
            fail(res, 403, 'FORBIDDEN', 'Origin not allowed');
            return;
        }
        next();
    });
    app.use(
        cors({
            origin: env.CORS_ORIGINS,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            credentials: true,
        }),
    );
    app.use(express.json({ limit: '100kb' }));
    app.use(sanitize);

    app.get('/health', validate(undefined, schemas.health), async (req, res) => {
        res.set('Cache-Control', 'no-store');
        if (req.query.deep === '1') {
            try {
                if (mongoose.connection.readyState !== 1 || !mongoose.connection.db)
                    throw new Error('Disconnected');
                await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 2000 });
            } catch {
                return fail(res, 503, 'DATABASE_UNAVAILABLE', 'Database unavailable');
            }
        }
        return send(res, { status: 'ok', uptime: process.uptime() });
    });

    // Rate limiting
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // Limit each IP to 100 requests per windowMs
        handler: (_req, res) => {
            fail(res, 429, 'RATE_LIMITED', 'Too many requests. Try again later.');
        },
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req) => req.method === 'OPTIONS', // Skip preflight requests
    });
    app.use('/api', limiter);

    app.use('/api', (_req, res, next) => {
        res.set('Cache-Control', 'private, no-store');
        next();
    });

    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/user', userRoutes);
    app.use('/api/dashboard', dashboardRoutes);
    app.use('/api/workouts', workoutRoutes);
    app.use('/api/diet', dietRoutes);
    app.use('/api/ai', aiRoutes);
    app.use('/api/progress', progressRoutes);

    // Root route
    app.get('/', validate(), (_req: Request, res: Response) => {
        send(res, { status: 'ok' });
    });

    app.use((_req, res) => {
        fail(res, 404, 'NOT_FOUND', 'Route not found');
    });

    app.use((error: { status?: number }, _req: Request, res: Response, next: NextFunction) => {
        if (res.headersSent) return next(error);
        if (error instanceof ServiceError) return sendServiceError(res, error);
        const status = error.status && error.status >= 400 && error.status < 500 ? error.status : 500;
        const message =
            status === 413 ? 'Request too large' : status === 500 ? 'Server error' : 'Invalid request';
        return fail(res, status, status === 500 ? 'SERVER_ERROR' : 'INVALID_REQUEST', message);
    });

    return app;
}
