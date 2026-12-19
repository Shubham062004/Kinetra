import { env } from './config/env';

import express, { Express, Request, Response, NextFunction } from 'express';
import { sanitize } from './middleware/sanitize';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import workoutRoutes from './routes/workoutRoutes';
import aiRoutes from './routes/aiRoutes';
import progressRoutes from './routes/progressRoutes';
import dietRoutes from './routes/dietRoutes';
import { startWorkout, completeWorkout } from './controllers/workoutController';
import { protect } from './middleware/authMiddleware';
import connectDB from './config/db';

const app: Express = express();
app.set('trust proxy', env.TRUST_PROXY_HOPS);


app.use(helmet());
app.use((req, res, next) => {
    const origin = req.get('Origin');
    if (origin !== undefined && !env.CORS_ORIGINS.includes(origin)) {
        res.status(403).json({ success: false, message: 'Origin not allowed' });
        return;
    }
    next();
});
app.use(cors({
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
}));
app.use(express.json({ limit: '100kb' }));
app.use(sanitize);

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { success: false, message: 'Too many requests from this IP, please try again later.' },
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

// Workout Session Routes
app.post('/api/workout-session/start', protect as any, startWorkout as any);
app.post('/api/workout-session/finish', protect as any, completeWorkout as any);
app.get('/api/workout-history', protect as any, (req: any, res: any) => res.status(200).json([])); // Mock history for now

// Root route
app.get('/', (req: Request, res: Response) => {
    res.status(200).json({ success: true, message: 'AstraFit API is running' });
});

// Error Handling Middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
});

connectDB().then(() => app.listen(env.PORT, () => console.log('Server ready')));
