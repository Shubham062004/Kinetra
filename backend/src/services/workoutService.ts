import { Types } from 'mongoose';
import { z } from 'zod';
import WorkoutSession from '../models/WorkoutSession';
import UserStats from '../models/UserStats';
import User from '../models/User';
import { exerciseCatalog, getExercise } from '../config/exercises';
import { ActivitySummary, HistoryPage, WorkoutEntry, WorkoutTotals } from '../shared/data';
import { estimateCalories } from '../shared/calories';
export { estimateCalories } from '../shared/calories';
import { schemas } from '../validators';

const totals = {
    workouts: { $sum: 1 },
    totalReps: { $sum: '$totalReps' },
    durationSeconds: { $sum: '$durationSeconds' },
    calories: { $sum: '$calories' },
};
const empty: WorkoutTotals = { workouts: 0, totalReps: 0, durationSeconds: 0, calories: 0 };
const dayMilliseconds = 86_400_000;
const historyFields = 'exerciseId totalReps durationSeconds calories formScore completedAt';

export async function rebuildStats(userId: Types.ObjectId): Promise<WorkoutTotals> {
    const [stats = empty] = await WorkoutSession.aggregate<WorkoutTotals>([
        { $match: { userId, durationSeconds: { $exists: true } } },
        { $group: { _id: null, ...totals } },
        { $project: { _id: 0 } },
    ]);
    // A delayed save must not overwrite a more recent aggregate.
    await UserStats.updateOne(
        { userId },
        [
            {
                $set: {
                    userId,
                    ...Object.fromEntries(
                        Object.entries(stats).map(([field, value]) => [
                            field,
                            {
                                $cond: [
                                    { $lte: [{ $ifNull: ['$workouts', 0] }, stats.workouts] },
                                    value,
                                    '$' + field,
                                ],
                            },
                        ]),
                    ),
                },
            },
            { $unset: ['workoutDuration', 'caloriesBurned', 'weeklyProgress'] },
        ],
        { upsert: true, updatePipeline: true },
    ).catch(async (error: unknown) => {
        if (typeof error !== 'object' || !error || !('code' in error) || error.code !== 11000) throw error;
        // A concurrent first save created the row. Recompute rather than reusing stale totals.
        return rebuildStats(userId);
    });
    return stats;
}

function entry(session: {
    _id: Types.ObjectId;
    exerciseId?: string | null;
    totalReps: number;
    durationSeconds: number;
    calories?: number | null;
    formScore?: number | null;
    completedAt: Date;
}): WorkoutEntry {
    return {
        id: session._id.toString(),
        exerciseId: session.exerciseId ?? null,
        totalReps: session.totalReps,
        durationSeconds: session.durationSeconds,
        calories: session.calories ?? null,
        formScore: session.formScore ?? null,
        completedAt: session.completedAt.toISOString(),
    };
}

export async function saveMLSession(id: string, input: z.infer<typeof schemas.session>) {
    const userId = new Types.ObjectId(id);
    const exercise = getExercise(input.exerciseId);
    const user = await User.findById(userId).select('weight').lean();
    if (!exercise?.ready || !exercise.aiTracked || !user) return null;

    const identity = { userId, requestId: input.requestId };
    const data = {
        ...input,
        userId,
        completedAt: input.completedAt
            ? new Date(Math.min(Date.parse(input.completedAt), Date.now()))
            : new Date(),
        calories: estimateCalories(exercise.met, input.durationSeconds, user.weight),
    };
    const session = await WorkoutSession.findOneAndUpdate(
        identity,
        { $setOnInsert: data },
        {
            upsert: true,
            returnDocument: 'after',
        },
    )
        .select(historyFields)
        .lean()
        .catch(async (error: unknown) => {
            if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
                return WorkoutSession.findOne(identity).select(historyFields).lean();
            }
            throw error;
        });
    if (!session) throw new Error('Session could not be saved');
    await rebuildStats(userId);
    return entry(session);
}

export async function getHistory(id: string, limit: number, cursor?: string): Promise<HistoryPage> {
    const userId = new Types.ObjectId(id);
    const after = cursor
        ? await WorkoutSession.findOne({ _id: cursor, userId }).select('completedAt').lean()
        : null;
    if (cursor && !after) return { items: [], nextCursor: null };
    const filter = after
        ? {
              completedAt: { $lte: after.completedAt },
              $or: [
                  { completedAt: { $lt: after.completedAt } },
                  { completedAt: after.completedAt, _id: { $lt: after._id } },
              ],
          }
        : {};
    const sessions = await WorkoutSession.find({ userId, durationSeconds: { $exists: true }, ...filter })
        .select(historyFields)
        .sort({ completedAt: -1, _id: -1 })
        .limit(limit + 1)
        .lean();
    const items = sessions.slice(0, limit).map(entry);
    return { items, nextCursor: sessions.length > limit ? items[limit - 1].id : null };
}

export async function getActivity(id: string, offsetMinutes: number): Promise<ActivitySummary> {
    const userId = new Types.ObjectId(id);
    const offset = offsetMinutes * 60_000;
    const today = Math.floor((Date.now() + offset) / dayMilliseconds);
    const rows = await WorkoutSession.aggregate<
        WorkoutTotals & {
            _id: number;
            scoreSum: number;
            scoreCount: number;
        }
    >([
        { $match: { userId, durationSeconds: { $exists: true }, completedAt: { $lte: new Date() } } },
        {
            $group: {
                _id: {
                    $floor: { $divide: [{ $add: [{ $toLong: '$completedAt' }, offset] }, dayMilliseconds] },
                },
                ...totals,
                scoreSum: { $sum: '$formScore' },
                scoreCount: { $sum: { $cond: [{ $isNumber: '$formScore' }, 1, 0] } },
            },
        },
    ]);
    const days = new Map(rows.map((row) => [row._id, row]));
    const dayTotals = (day: number): WorkoutTotals => {
        const { workouts, totalReps, durationSeconds, calories } = days.get(day) ?? empty;
        return { workouts, totalReps, durationSeconds, calories };
    };
    const overall = { ...empty };
    let scoreSum = 0;
    let scoreCount = 0;
    for (const row of rows) {
        overall.workouts += row.workouts;
        overall.totalReps += row.totalReps;
        overall.durationSeconds += row.durationSeconds;
        overall.calories += row.calories;
        scoreSum += row.scoreSum;
        scoreCount += row.scoreCount;
    }
    let streak = 0;
    for (let day = days.has(today) ? today : today - 1; days.has(day); day--) streak++;
    return {
        today: dayTotals(today),
        totals: overall,
        streak,
        averageScore: scoreCount ? Math.round(scoreSum / scoreCount) : null,
        week: Array.from({ length: 7 }, (_, index) => {
            const day = today - 6 + index;
            return { date: new Date(day * dayMilliseconds).toISOString().slice(0, 10), ...dayTotals(day) };
        }),
    };
}

export function listExercisePage(search = '', offset = 0, limit = 50) {
    const value = search.toLowerCase().trim();
    return exerciseCatalog
        .filter((exercise) => exercise.name.toLowerCase().includes(value))
        .slice(offset, offset + limit);
}
