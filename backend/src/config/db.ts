import { logger } from '../utils/logger';
import { env } from '../config/env';
import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        await mongoose.connect(env.MONGODB_URI);
        logger.info('MongoDB connected');
    } catch {
        logger.error('Database connection failed');
        process.exit(1);
    }
};

export default connectDB;
