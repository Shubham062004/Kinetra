import { z } from 'zod';
import type { ActivitySummary, CoachReply, DietPlan, DietPreferences, HistoryPage, Profile, WorkoutEntry } from '../../../../backend/src/shared/data';

const totals = z.object({
  workouts: z.number(), totalReps: z.number(), durationSeconds: z.number(), calories: z.number(),
});
export const activity: z.ZodType<ActivitySummary> = z.object({
  today: totals, totals, week: z.array(totals.extend({ date: z.iso.date() })).length(7),
  averageScore: z.number().nullable(), streak: z.number(),
});
export const workout: z.ZodType<WorkoutEntry> = z.object({
  id: z.string(), exerciseId: z.string().nullable(), durationSeconds: z.number(),
  totalReps: z.number(), calories: z.number().nullable(), formScore: z.number().nullable(), completedAt: z.iso.datetime(),
});
export const history: z.ZodType<HistoryPage> = z.object({ items: z.array(workout), nextCursor: z.string().nullable() });
export const settings = z.object({ notifications: z.boolean() });
export const profile: z.ZodType<Profile> = z.object({
  id: z.string(), name: z.string(), email: z.string(), age: z.number().optional(), height: z.number().optional(),
  weight: z.number().optional(), primaryGoal: z.string().optional(), weeklyCommitment: z.number().optional(),
  preferences: settings,
});
export const auth = z.object({ user: profile, token: z.string().min(1) });
export const dietPlan: z.ZodType<DietPlan> = z.object({
  supplements: z.array(z.string()), generatedAt: z.iso.datetime(),
  calories: z.number(), protein: z.number(), carbs: z.number(), fats: z.number(),
  meals: z.array(z.object({ name: z.string(), description: z.string(), calories: z.number(), protein: z.number() })),
});
export const dietPreferences: z.ZodType<DietPreferences> = z.object({
  equationSex: z.enum(['female', 'male']).optional(), activity: z.enum(['low', 'light', 'moderate', 'high']).optional(),
  dietType: z.string().optional(), allergies: z.array(z.string()), intermittentFasting: z.boolean(),
});
export const diet = z.object({ plan: dietPlan.nullable(), preferences: dietPreferences, nextGenerationAt: z.iso.datetime().nullable() });
export const message = z.object({ message: z.string() });
export const health = z.object({ status: z.literal('ok'), uptime: z.number().nonnegative() });
const nutrition = z.object({
  calories: z.number().min(1200), protein: z.number().positive(), carbs: z.number().nonnegative(), fats: z.number().positive(),
});
const prose = z.string().trim().min(1).max(1000).refine(value =>
  !value.includes('{') && !value.includes('}') && !value.startsWith('[') && !value.includes('```'));
export const chat: z.ZodType<CoachReply> = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), message: prose }),
  z.object({ type: z.literal('workout_plan'), message: prose, items: z.array(z.object({
    exerciseId: z.string(), sets: z.int().positive(), reps: z.int().positive(),
  })).min(1).max(9) }),
  z.object({ type: z.literal('diet_summary'), message: prose, targets: nutrition }),
]);
