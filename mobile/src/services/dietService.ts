import { request } from './api';
import { diet, dietPlan, dietPreferences } from './contracts';
import { DietPreferences } from '../types/apiTypes';

export const dietService = {
  get: () => request(diet, { url: 'diet' }),
  generate: () => request(dietPlan, { url: 'ai/diet/generate', method: 'POST' }),
  savePreferences: (data: DietPreferences) => request(dietPreferences, { url: 'diet/preferences', method: 'PUT', data, idempotent: true }),
};
