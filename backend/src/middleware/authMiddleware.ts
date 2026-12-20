import { fail } from '../utils/respond';
import { Request, RequestHandler } from 'express';
import User from '../models/User';
import { verifyToken } from '../utils/jwt';

export interface AuthRequest extends Request {
    user?: { id: string };
}

export const protect: RequestHandler = async (req, res, next) => {
    const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    let identity;
    try {
        identity = token && verifyToken(token);
    } catch {
        identity = undefined;
    }
    if (
        !identity ||
        !(await User.exists({
            _id: identity.id,
            sessionVersion: identity.version === 0 ? { $in: [0, null] } : identity.version,
        }))
    ) {
        fail(res, 401, 'UNAUTHORIZED', 'Authentication required');
        return;
    }
    Object.assign(req, { user: identity });
    next();
};
