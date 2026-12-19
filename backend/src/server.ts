import { createApp } from './app';
import connectDB from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';

connectDB().then(() => createApp().listen(env.PORT, () => logger.info('Server ready')));
