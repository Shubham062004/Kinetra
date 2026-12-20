import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import type { z } from 'zod';
import User from '../models/User';
import { env } from '../config/env';
import { schemas } from '../validators';
import { isStrongPassword, passwordHint } from '../shared/password';
import { ServiceError } from '../utils/serviceError';
import { generateToken } from '../utils/jwt';
import { hashPassword } from '../utils/hashPassword';
import { profile } from './userService';
import { requestReset, verifyCode, resetFields } from './otpService';

// Earlier versions saved addresses without normalizing case. Prefer an exact match
// if historical accounts differ only by case, and never merge those accounts.
async function resolveEmail(input: string): Promise<string> {
    const matches = await User.find({ email: input })
        .collation({ locale: 'en', strength: 2 })
        .select('email')
        .limit(2)
        .lean();
    if (matches.length === 1) return matches[0].email;
    return matches.find((user) => user.email === input)?.email ?? input.toLowerCase();
}

const findUserByEmail = async (email: string) => {
    return User.findOne({ email: await resolveEmail(email) }).lean();
};

const createUser = async (data: z.infer<typeof schemas.register>) => {
    return User.create({
        name: data.name,
        email: data.email,
        password: data.password, // Mongoose hashes automatically via pre-save hook
        age: data.age,
        height: data.height,
        weight: data.weight,
        fitness_goal: data.goal,
    });
};

function checkPassword(password: string) {
    if (!isStrongPassword(password)) throw new ServiceError(400, 'INVALID_REQUEST', passwordHint);
}

function signedIn(user: Parameters<typeof profile>[0] & { sessionVersion?: number }) {
    return { user: profile(user), token: generateToken(user._id.toString(), user.sessionVersion ?? 0) };
}

export async function register(input: z.infer<typeof schemas.register>) {
    checkPassword(input.password);
    if (await findUserByEmail(input.email)) {
        throw new ServiceError(400, 'INVALID_REQUEST', 'User already exists');
    }
    return signedIn(await createUser({ ...input, email: input.email.toLowerCase() }));
}

export async function login(input: z.infer<typeof schemas.login>) {
    const user = await User.findOne({ email: await resolveEmail(input.email) })
        .select('+password')
        .lean();
    if (!user?.password || !(await bcrypt.compare(input.password, user.password))) {
        throw new ServiceError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }
    return signedIn(user);
}

export async function forgotPassword(email: string) {
    await requestReset(await resolveEmail(email));
}

export async function resetPassword(email: string, otp: string, password?: string) {
    if (password !== undefined) checkPassword(password);
    if (!(await verifyCode(await resolveEmail(email), otp, password))) {
        throw new ServiceError(400, 'INVALID_REQUEST', 'Invalid or expired OTP');
    }
}

const client = new OAuth2Client();
const audiences = env.GOOGLE_CLIENT_IDS.length
    ? env.GOOGLE_CLIENT_IDS
    : env.GOOGLE_CLIENT_ID
      ? [env.GOOGLE_CLIENT_ID]
      : [];

export async function googleLogin(idToken: string) {
    if (!audiences.length) throw new ServiceError(503, 'UNAVAILABLE', 'Google login unavailable');
    const ticket = await client.verifyIdToken({ idToken, audience: audiences }).catch(() => null);
    const payload = ticket?.getPayload();
    if (!payload?.email || !payload.email_verified) {
        throw new ServiceError(401, 'UNAUTHORIZED', 'Invalid Google token');
    }
    const email = payload.email.trim().toLowerCase();
    const user =
        (await findUserByEmail(email)) ??
        (await createUser({
            name: payload.name || 'Google User',
            email,
            password: randomBytes(32).toString('hex'),
        }));
    return signedIn(user);
}

export async function changePassword(id: string, current: string, next: string) {
    checkPassword(next);
    const user = await User.findById(id).select('_id +password').lean();
    if (!user?.password || !(await bcrypt.compare(current, user.password))) {
        throw new ServiceError(403, 'FORBIDDEN', 'Incorrect current password');
    }
    const result = await User.updateOne(
        { _id: user._id, password: user.password },
        {
            $set: { password: await hashPassword(next) },
            $inc: { sessionVersion: 1 },
            $unset: resetFields,
        },
    );
    if (!result.modifiedCount) throw new ServiceError(409, 'CONFLICT', 'Password changed. Try again.');
}
