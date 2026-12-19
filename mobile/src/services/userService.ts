import { z } from 'zod';
import { request } from './api';
import { profile, settings } from './contracts';
import { User, UserSettings } from '../types/apiTypes';

type ProfileFields = Pick<User, 'name' | 'age' | 'height' | 'weight' | 'primaryGoal' | 'weeklyCommitment'>;
export const userService = {
  getProfile: () => request(profile, { url: 'user/profile' }),
  updateProfile: (data: Partial<ProfileFields>) => request(profile, { url: 'user/profile', method: 'PUT', data }),
  updateSettings: (data: UserSettings) => request(settings, { url: 'user/settings', method: 'PATCH', data }),
  deleteAccount: () => request(z.null(), { url: 'user', method: 'DELETE' }),
};
