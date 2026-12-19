import { exerciseCatalog } from '../config/exercises';
import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { fail, send } from '../utils/respond';
import { getActivity, getHistory, saveMLSession } from '../services/workoutService';

export async function saveSession(req: AuthRequest, res: Response) {
    const session = await saveMLSession(req.user!.id, req.body);
    if (!session) return fail(res, 400, 'EXERCISE_UNAVAILABLE', 'This exercise is unavailable for tracking.');
    return send(res, session, 201);
}

export async function history(req: AuthRequest, res: Response) {
    return send(res, await getHistory(req.user!.id, Number(req.query.limit ?? 20), req.query.cursor as string | undefined));
}

export async function activity(req: AuthRequest, res: Response) {
    return send(res, await getActivity(req.user!.id, Number(req.query.offset ?? 0)));
}

export function listExercises(req: AuthRequest, res: Response) {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    return send(res, exerciseCatalog.filter(exercise => exercise.name.toLowerCase().includes(search)));
}
