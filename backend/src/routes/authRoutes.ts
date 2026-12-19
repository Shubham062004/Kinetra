import { validate, schemas } from '../validators';
import express from 'express';
import { changePassword, register, login, forgotPassword, verifyOtp, resetPassword, googleAuth, getMe } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

import { authLimits } from '../middleware/rateLimiters';

const router = express.Router();

router.post('/register', ...authLimits(), validate(schemas.register), register);
router.post('/login', ...authLimits(), validate(schemas.login), login);
router.post('/forgot-password', ...authLimits(), validate(schemas.forgot), forgotPassword);
router.post('/verify-otp', ...authLimits(), validate(schemas.verify), verifyOtp);
router.post('/reset-password', ...authLimits(), validate(schemas.reset), resetPassword);
router.post('/google', validate(schemas.google), googleAuth);
router.post('/change-password', protect, ...authLimits(), validate(schemas.change), changePassword);
router.get('/me', protect, validate(), getMe);

export default router;
