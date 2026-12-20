import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function generateToken(id: string, version: number) {
    return jwt.sign({ id, version }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '7d' });
}

export function verifyToken(token: string) {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], maxAge: '7d' });
    if (
        typeof payload === 'string' ||
        typeof payload.id !== 'string' ||
        !/^[a-f\d]{24}$/i.test(payload.id) ||
        !payload.exp
    ) {
        throw new Error('Invalid token');
    }
    const version: unknown = payload.version ?? 0;
    if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0) {
        throw new Error('Invalid session version');
    }
    return { id: payload.id, version };
}
