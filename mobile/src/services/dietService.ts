import { request } from './api';
import { diet, dietPreferences } from './contracts';
import { DietPreferences } from '../types/apiTypes';

export const dietService = {
  get: () => request(diet, { url: 'diet' }),
  generate: () => request(diet, { url: 'diet/generate', method: 'POST', timeout: 45_000 }),
  savePreferences: (data: DietPreferences) => request(dietPreferences, { url: 'diet/preferences', method: 'PUT', data, idempotent: true }),
};
