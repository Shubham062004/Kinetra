import { fail, send } from '../utils/respond';
import { AuthRequest } from '../middleware/authMiddleware';
import { hashPassword } from '../utils/hashPassword';
import { randomBytes } from 'node:crypto';
import { env } from '../config/env';
import { Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User';
import { profile } from './userController';
import { findUserByEmail, createUser, resolveEmail } from '../services/authService';
import { requestReset, verifyCode, resetFields } from '../services/otpService';
import { generateToken } from '../utils/jwt';
import { isStrongPassword, passwordHint } from '../shared/password';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password, age, height, weight, goal } = req.body;

        if (!name || !email || !password) {
             fail(res, 400, 'INVALID_REQUEST', 'Name, email, and password are required');
             return;
        }

        if (!isStrongPassword(password)) {
            fail(res, 400, 'INVALID_REQUEST', passwordHint);
            return;
        }

        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            fail(res, 400, 'INVALID_REQUEST', 'User already exists');
            return;
        }

        const user = await createUser({
            name,
            email: email.toLowerCase(),
            password,
            age,
            height,
            weight,
            goal
        });

        const token = generateToken(user._id.toString());

        send(res, { user: profile(user), token }, 201);
    } catch {
        fail(res, 500, 'SERVER_ERROR', 'Server error');
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            fail(res, 400, 'INVALID_REQUEST', 'Email and password are required');
            return;
        }

        const user = await User.findOne({ email: await resolveEmail(email) }).select('+password');
        if (!user) {
            fail(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
            return;
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            fail(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
            return;
        }

        const token = generateToken(user._id.toString());

        send(res, { user: profile(user), token });
    } catch {
        fail(res, 500, 'SERVER_ERROR', 'Server error');
    }
};

export const forgotPassword = async (req: Request, res: Response) => {
    await requestReset(await resolveEmail(req.body.email));
    send(res, { message: 'If the account exists, a code will be sent.' });
};

export const verifyOtp = async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    if (!await verifyCode(await resolveEmail(email), otp)) {
        return fail(res, 400, 'INVALID_REQUEST', 'Invalid or expired OTP');
    }
    send(res, { message: 'OTP verified successfully' });
};

export const resetPassword = async (req: Request, res: Response) => {
    const { email, otp, newPassword } = req.body;
    if (!isStrongPassword(newPassword)) {
        return fail(res, 400, 'INVALID_REQUEST', passwordHint);
    }
    if (!await verifyCode(await resolveEmail(email), otp, newPassword)) {
        return fail(res, 400, 'INVALID_REQUEST', 'Invalid or expired OTP');
    }
    send(res, { message: 'Password updated successfully' });
};

const client = new OAuth2Client();
const audiences = env.GOOGLE_CLIENT_IDS.length ? env.GOOGLE_CLIENT_IDS :
    (env.GOOGLE_CLIENT_ID ? [env.GOOGLE_CLIENT_ID] : []);

export const googleAuth = async (req: Request, res: Response) => {
    if (!audiences.length) {
        return fail(res, 503, 'UNAVAILABLE', 'Google login unavailable');
    }
    const ticket = await client.verifyIdToken({
        idToken: req.body.idToken,
        audience: audiences,
    }).catch(() => null);
    const payload = ticket?.getPayload();
    if (!payload?.email || !payload.email_verified) {
        return fail(res, 401, 'UNAUTHORIZED', 'Invalid Google token');
    }
    const email = payload.email.trim().toLowerCase();
    const user = await findUserByEmail(email) ?? await createUser({
        name: payload.name || 'Google User',
        email,
        password: randomBytes(32).toString('hex'),
    });
    return send(res, { user: profile(user), token: generateToken(user._id.toString()) });
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.user!.id);
        if (!user) {
            fail(res, 404, 'NOT_FOUND', 'User not found');
            return;
        }
        send(res, profile(user));
    } catch {
        fail(res, 500, 'SERVER_ERROR', 'Server error');
    }
};

export async function changePassword(req: AuthRequest, res: Response) {
    const { currentPassword, newPassword } = req.body;
    if (!isStrongPassword(newPassword)) {
        return fail(res, 400, 'INVALID_REQUEST', passwordHint);
    }
    const user = await User.findById(req.user!.id).select('_id +password');
    if (!user?.password || !await user.matchPassword(currentPassword)) {
        return fail(res, 403, 'FORBIDDEN', 'Incorrect current password');
    }
    const result = await User.updateOne({ _id: user._id, password: user.password }, {
        $set: { password: await hashPassword(newPassword) }, $unset: resetFields,
    });
    if (!result.modifiedCount) {
        return fail(res, 409, 'CONFLICT', 'Password changed. Try again.');
    }
    send(res, { message: 'Password updated successfully' });
}
