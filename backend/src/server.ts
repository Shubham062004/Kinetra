import { env } from './config/env';

import express, { Express, Request, Response, NextFunction } from 'express';
import { sanitize } from './middleware/sanitize';
import { validate, schemas } from './validators';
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
app.post('/api/workout-session/start', protect, validate(schemas.start), startWorkout);
app.post('/api/workout-session/finish', protect, validate(schemas.complete), completeWorkout);
app.get('/api/workout-history', protect, validate(), (_req, res) => res.status(200).json([])); // Mock history for now

// Root route
app.get('/', validate(), (req: Request, res: Response) => {
    res.status(200).json({ success: true, message: 'AstraFit API is running' });
});

app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((error: { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    const status = error.status && error.status >= 400 && error.status < 500 ? error.status : 500;
    const message = status === 413 ? 'Request too large' : status === 500 ? 'Server error' : 'Invalid request';
    res.status(status).json({ success: false, message });
});

connectDB().then(() => app.listen(env.PORT, () => console.log('Server ready')));
