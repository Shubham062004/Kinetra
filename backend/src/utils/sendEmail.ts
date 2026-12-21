import { logger } from './logger';
import { env } from '../config/env';

export async function sendEmail(email: string, code: string) {
    if (!env.RESEND_API_KEY) {
        if (env.NODE_ENV === 'development') logger.info('Development reset code: ' + code);
        return;
    }
    const html = `<div style="background:#090B0C;color:#F4F6F0;padding:32px;font-family:Arial,sans-serif">
        <h1 style="color:#C1FA49">Kinetra</h1>
        <h2>Reset your password</h2>
        <p>Enter this code in the app within 10 minutes.</p>
        <p style="background:#151A17;color:#C1FA49;letter-spacing:6px;padding:16px;font-size:30px">${code}</p>
        <p style="color:#A7AFA9">If you didn’t request a reset, you can ignore this email.</p>
    </div>`;
    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
            from: `${env.MAIL_FROM_NAME} <${env.MAIL_FROM_EMAIL}>`,
            to: [email],
            subject: 'Reset your Kinetra password',
            html,
        }),
    });
    if (!response.ok) throw new Error('Email delivery failed');
}
