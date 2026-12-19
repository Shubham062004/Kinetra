import { env } from '../config/env';
import jwt from 'jsonwebtoken';

const generateToken = (id: string): string => {
    return jwt.sign({ id }, env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

export default generateToken;
