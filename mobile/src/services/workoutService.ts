import { request } from './api';
import { activity, history, workout } from './contracts';

import type { SessionInput } from '../features/workout/pending';

export const workoutService = {
  activity: (offset: number) => request(activity, { url: 'workouts/activity', params: { offset } }),
  history: (cursor?: string) => request(history, { url: 'workouts/history', params: { cursor } }),
  save: (data: SessionInput) => request(workout, { url: 'workouts/session', method: 'POST', idempotent: true, data }),
};
