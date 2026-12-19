import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { hashPassword } from '../utils/hashPassword';
import { env } from '../config/env';
import User from '../models/User';
import transporter from '../config/mailer';

const maxAttempts = 5;
export const resetFields = { otp_code: 1, otp_expires_at: 1, otp_attempts: 1, otp_sent_at: 1 } as const;

function digest(email: string, code: string) {
    return createHmac('sha256', env.JWT_SECRET).update('password-reset:' + email + ':' + code).digest();
}

async function sendCode(email: string, code: string) {
    await transporter.sendMail({
        from: env.EMAIL_USER, to: email, subject: 'Kinetra password reset',
        text: 'Your code is ' + code + '. It expires in 10 minutes.',
    });
}

export async function requestReset(email: string) {
    const code = randomInt(1_000_000).toString().padStart(6, '0');
    const now = Date.now();
    const result = await User.updateOne({
        email,
        $or: [{ otp_sent_at: { $exists: false } }, { otp_sent_at: { $lte: new Date(now - 60_000) } }],
    }, {
        $set: {
            otp_code: digest(email, code).toString('hex'),
            otp_sent_at: new Date(now),
            otp_expires_at: new Date(now + 600_000),
            otp_attempts: 0,
        },
    });
    if (result.modifiedCount) {
        void sendCode(email, code).catch(() => console.error('Reset email delivery failed'));
    }
}

export async function verifyCode(email: string, otp: string, newPassword?: string) {
    const active = { email, otp_attempts: { $lt: maxAttempts }, otp_expires_at: { $gt: new Date() } };
    const user = await User.findOne(active).select('_id +otp_code +otp_sent_at');
    if (!user?.otp_code || !user.otp_sent_at) return false;
    const current = { ...active, _id: user._id, otp_sent_at: user.otp_sent_at, otp_code: user.otp_code };
    const stored = Buffer.from(user.otp_code, 'hex');
    const expected = digest(email, otp);
    if (stored.length !== expected.length || !timingSafeEqual(stored, expected)) {
        await User.updateOne(current, { $inc: { otp_attempts: 1 } });
        return false;
    }
    if (!newPassword) return true;

    // Recheck expiry and consume this exact issuance atomically after hashing.
    const password = await hashPassword(newPassword);
    const result = await User.updateOne({ ...current, otp_expires_at: { $gt: new Date() } }, {
        $set: { password }, $unset: resetFields,
    });
    return result.modifiedCount === 1;
}
