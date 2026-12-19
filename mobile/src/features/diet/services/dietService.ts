import { request } from '@/shared/api/api';
import { diet, dietPreferences } from '@/shared/api/contracts';
import { DietPreferences } from '@/shared/api/apiTypes';

export const dietService = {
  get: () => request(diet, { url: 'diet' }),
  generate: () => request(diet, { url: 'diet/generate', method: 'POST', timeout: 45_000 }),
  savePreferences: (data: DietPreferences) => request(dietPreferences, { url: 'diet/preferences', method: 'PUT', data, idempotent: true }),
};
