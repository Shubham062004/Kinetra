import { env } from '../config/env';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(env.EMAIL_PORT || '587'),
    auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
    },
});

export default transporter;
