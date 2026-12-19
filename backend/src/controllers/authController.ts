import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/authMiddleware';
import * as auth from '../services/authService';
import { getProfile } from '../services/userService';
import { fail, send } from '../utils/respond';

export async function register(req: Request, res: Response) {
    return send(res, await auth.register(req.body), 201);
}

export async function login(req: Request, res: Response) {
    return send(res, await auth.login(req.body));
}

export async function forgotPassword(req: Request, res: Response) {
    await auth.forgotPassword(req.body.email);
    return send(res, { message: 'If the account exists, a code will be sent.' });
}

export async function verifyOtp(req: Request, res: Response) {
    await auth.resetPassword(req.body.email, req.body.otp);
    return send(res, { message: 'OTP verified successfully' });
}

export async function resetPassword(req: Request, res: Response) {
    await auth.resetPassword(req.body.email, req.body.otp, req.body.newPassword);
    return send(res, { message: 'Password updated successfully' });
}

export async function googleAuth(req: Request, res: Response) {
    return send(res, await auth.googleLogin(req.body.idToken));
}

export async function getMe(req: AuthRequest, res: Response) {
    const user = await getProfile(req.user!.id);
    return user ? send(res, user) : fail(res, 404, 'NOT_FOUND', 'User not found');
}

export async function changePassword(req: AuthRequest, res: Response) {
    await auth.changePassword(req.user!.id, req.body.currentPassword, req.body.newPassword);
    return send(res, { message: 'Password updated successfully' });
}
