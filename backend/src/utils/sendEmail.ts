import { env } from '../config/env';
import nodemailer from 'nodemailer';

interface EmailOptions {
    email: string;
    subject: string;
    message: string;
}

const sendEmail = async (options: EmailOptions): Promise<void> => {
    // Create a transporter
    const transporter = nodemailer.createTransport({
        host: env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(env.EMAIL_PORT || '587', 10),
        auth: {
            user: env.EMAIL_USER,
            pass: env.EMAIL_PASS,
        },
    });

    // Configure the email options
    const mailOptions = {
        from: `AstraFit <${env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    };

    // Send the email
    await transporter.sendMail(mailOptions);
};

export default sendEmail;
