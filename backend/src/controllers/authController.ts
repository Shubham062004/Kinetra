import { AuthRequest } from '../middleware/authMiddleware';
import { hashPassword } from '../utils/hashPassword';
import { resetFields } from '../services/otpService';
import { env } from '../config/env';
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser } from '../services/authService';
import { requestReset, verifyCode } from '../services/otpService';
import { generateToken } from '../utils/jwt';
import { isStrongPassword, passwordHint } from '../shared/password';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password, age, height, weight, goal } = req.body;

        if (!name || !email || !password) {
             res.status(400).json({ success: false, message: 'Name, email, and password are required' });
             return;
        }

        if (!isStrongPassword(password)) {
            res.status(400).json({ success: false, message: passwordHint });
            return;
        }

        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            res.status(400).json({ success: false, message: 'User already exists' });
            return;
        }

        const user = await createUser({
            name,
            email,
            password,
            age,
            height,
            weight,
            goal
        });

        const token = generateToken(user._id.toString());

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age,
                height: user.height,
                weight: user.weight,
                fitness_goal: user.fitness_goal,
            },
            token
        });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Email and password are required' });
            return;
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password as string);
        if (!isMatch) {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
            return;
        }

        const token = generateToken(user._id.toString());

        res.status(200).json({
            message: 'Logged in successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token
        });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const forgotPassword = async (req: Request, res: Response) => {
    await requestReset(req.body.email);
    res.json({ message: 'If the account exists, a code will be sent.' });
};

export const verifyOtp = async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    if (!await verifyCode(email, otp)) {
        return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    res.json({ message: 'OTP verified successfully' });
};

export const resetPassword = async (req: Request, res: Response) => {
    const { email, otp, newPassword } = req.body;
    if (!isStrongPassword(newPassword)) {
        return res.status(400).json({ success: false, message: passwordHint });
    }
    if (!await verifyCode(email, otp, newPassword)) {
        return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    res.json({ message: 'Password updated successfully' });
};

import { OAuth2Client } from 'google-auth-library';
const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const googleAuth = async (req: Request, res: Response): Promise<void> => {
    try {
        const { idToken } = req.body;
        
        if (!idToken) {
            res.status(400).json({ success: false, message: 'Google ID token is required' });
            return;
        }

        const ticket = await client.verifyIdToken({
            idToken,
            audience: env.GOOGLE_CLIENT_ID,
        });
        
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            res.status(400).json({ success: false, message: 'Invalid Google token' });
            return;
        }

        const { email, name } = payload;
        let user = await findUserByEmail(email);

        if (!user) {
            // Create user if they don't exist
            // Generate a random password for Google-auth users
            user = await createUser({
                name: name || 'Google User',
                email,
                password: Math.random().toString(36).slice(-8) + 'A1!',
            });
        }

        const token = generateToken(user._id.toString());

        res.status(200).json({
            message: 'Logged in successfully with Google',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token
        });

    } catch (error) {

        res.status(401).json({ success: false, message: 'Invalid Google token or server error' });
    }
};
import User from '../models/User';

export const getMe = async (req: any, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        res.status(200).json({ user });
    } catch (error) {

        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export async function changePassword(req: AuthRequest, res: Response) {
    const { currentPassword, newPassword } = req.body;
    if (!isStrongPassword(newPassword)) {
        return res.status(400).json({ success: false, message: passwordHint });
    }
    const user = await User.findById(req.user!.id).select('_id +password');
    if (!user?.password || !await user.matchPassword(currentPassword)) {
        return res.status(403).json({ success: false, message: 'Incorrect current password' });
    }
    const result = await User.updateOne({ _id: user._id, password: user.password }, {
        $set: { password: await hashPassword(newPassword) }, $unset: resetFields,
    });
    if (!result.modifiedCount) {
        return res.status(409).json({ success: false, message: 'Password changed. Try again.' });
    }
    res.json({ message: 'Password updated successfully' });
}
