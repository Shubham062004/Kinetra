import { env } from '../config/env';
import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        await mongoose.connect(env.MONGODB_URI);
        console.log('MongoDB connected');
    } catch (error: any) {
        console.error('Database connection failed');
        process.exit(1);
    }
};

export default connectDB;
