import { request } from '@/shared/api/api';
import { auth, message, profile } from '@/shared/api/contracts';

type Credentials = { email: string; password: string };
type Registration = Credentials & {
  name: string;
  age?: number;
  height?: number;
  weight?: number;
  goal?: string;
};

export const authService = {
  login: (data: Credentials) =>
    request(auth, { url: 'auth/login', timeout: 90_000, method: 'POST', public: true, data }),
  register: (data: Registration) =>
    request(auth, { url: 'auth/register', timeout: 90_000, method: 'POST', public: true, data }),
  googleAuth: (idToken: string) =>
    request(auth, { url: 'auth/google', timeout: 90_000, method: 'POST', public: true, data: { idToken } }),
  me: () => request(profile, { url: 'auth/me' }),
  forgot: (email: string) =>
    request(message, { url: 'auth/forgot-password', method: 'POST', public: true, data: { email } }),
  verify: (email: string, otp: string) =>
    request(message, { url: 'auth/verify-otp', method: 'POST', public: true, data: { email, otp } }),
  reset: (email: string, otp: string, newPassword: string) =>
    request(message, {
      url: 'auth/reset-password',
      method: 'POST',
      public: true,
      data: { email, otp, newPassword },
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request(message, { url: 'auth/change-password', method: 'POST', data: { currentPassword, newPassword } }),
};
