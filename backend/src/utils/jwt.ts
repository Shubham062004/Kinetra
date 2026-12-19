import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function generateToken(id: string) {
    return jwt.sign({ id }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '7d' });
}

export function verifyToken(token: string) {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], maxAge: '7d' });
    if (typeof payload === 'string' || typeof payload.id !== 'string' ||
        !/^[a-f\d]{24}$/i.test(payload.id) || !payload.exp) {
        throw new Error('Invalid token');
    }
    return { id: payload.id };
}
