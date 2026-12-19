import express from 'express';
import { register, login, forgotPassword, verifyOtp, resetPassword, googleAuth, getMe } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

import { authLimits } from '../middleware/rateLimiters';

const router = express.Router();

router.post('/register', ...authLimits(), register);
router.post('/login', ...authLimits(), login);
router.post('/forgot-password', ...authLimits(), forgotPassword);
router.post('/verify-otp', ...authLimits(), verifyOtp);
router.post('/reset-password', ...authLimits(), resetPassword);
router.post('/google', googleAuth);
router.get('/me', protect as any, getMe as any);

export default router;
