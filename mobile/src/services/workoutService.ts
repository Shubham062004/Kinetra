import { request } from './api';
import { activity, history, workout } from './contracts';

export interface SessionInput {
  exerciseId: string;
  requestId: string;
  totalReps: number;
  durationSeconds: number;
  formScore: number | null;
}

export const workoutService = {
  activity: (offset: number) => request(activity, { url: 'workouts/activity', params: { offset } }),
  history: (cursor?: string) => request(history, { url: 'workouts/history', params: { cursor } }),
  save: (data: SessionInput) => request(workout, { url: 'workouts/session', method: 'POST', idempotent: true, data }),
};
