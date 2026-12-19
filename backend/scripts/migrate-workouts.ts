import { logger } from '../src/utils/logger';
import { connection, disconnect, Types } from 'mongoose';
import connectDB from '../src/config/db';
import { getExercise } from '../src/config/exercises';
import WorkoutSession from '../src/models/WorkoutSession';
import User from '../src/models/User';
import { estimateCalories, rebuildStats } from '../src/services/workoutService';

interface LegacySession {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    exerciseName?: string;
    duration?: number;
    totalReps?: number;
    formAccuracy?: number;
}

const aliases: Record<string, string> = {
    pushup: 'pushup',
    pushups: 'pushup',
    squat: 'squats',
    squats: 'squats',
    backsquat: 'squats',
    backsquats: 'squats',
    bodyweightsquat: 'squats',
    bodyweightsquats: 'squats',
    bicepcurl: 'bicepcurl',
    bicepcurls: 'bicepcurl',
    shoulderpress: 'shoulderpress',
    bentoverrow: 'bentoverrow',
    bentoverrows: 'bentoverrow',
    lateralraise: 'lateralraise',
    lateralraises: 'lateralraise',
    bandsquat: 'bandsquat',
    bandsquats: 'bandsquat',
    deadlift: 'deadlift',
    deadlifts: 'deadlift',
    lunge: 'lunges',
    lunges: 'lunges',
    crunch: 'crunches',
    crunches: 'crunches',
    plank: 'planks',
    planks: 'planks',
};

async function migrate() {
    const apply = process.argv.includes('--apply');
    await connectDB();
    const sessions = connection.db!.collection<LegacySession>(WorkoutSession.collection.name);
    let count = 0;
    let unknown = 0;
    let invalid = 0;
    for await (const row of sessions.find({ durationSeconds: { $exists: false } })) {
        const id = aliases[(row.exerciseName ?? '').toLowerCase().replace(/[^a-z]/g, '')];
        const exercise = getExercise(id);
        if (!exercise) unknown++;
        if (!Number.isFinite(row.duration) || row.duration! < 0 || !Number.isFinite(row.totalReps)) {
            invalid++;
            continue;
        }
        count++;
        if (!apply) continue;
        const durationSeconds = row.duration!;
        const user = exercise ? await User.findById(row.userId).select('weight').lean() : null;
        // Legacy manual completions stamped 100 regardless of measured form.
        // A perfect historical score cannot be distinguished reliably from that placeholder.
        const form = row.formAccuracy;
        const formScore =
            exercise?.aiTracked && typeof form === 'number' && form >= 0 && form < 100 ? form : null;
        await sessions.updateOne(
            { _id: row._id, durationSeconds: { $exists: false } },
            {
                $set: {
                    exerciseId: exercise?.id ?? null,
                    durationSeconds,
                    formScore,
                    calories: exercise ? estimateCalories(exercise.met, durationSeconds, user?.weight) : null,
                },
                $unset: { exerciseName: '', duration: '', caloriesBurned: '', formAccuracy: '' },
            },
        );
    }
    if (apply) {
        for await (const user of User.find().select('_id').lean().cursor()) await rebuildStats(user._id);
        await User.collection.updateMany(
            { 'preferences.darkMode': { $exists: true } },
            {
                $unset: { 'preferences.darkMode': '' },
            },
        );
    }
    logger.info('Workout migration complete', {
        mode: apply ? 'applied' : 'dry run',
        count,
        unknown,
        invalid,
    });
    if (invalid) process.exitCode = 1;
}

migrate()
    .catch(() => {
        logger.error('Workout migration failed');
        process.exitCode = 1;
    })
    .finally(() => disconnect());
