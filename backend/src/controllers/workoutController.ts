import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { fail, send } from '../utils/respond';
import { getActivity, getHistory, listExercisePage, saveMLSession } from '../services/workoutService';

export async function saveSession(req: AuthRequest, res: Response) {
    const session = await saveMLSession(req.user!.id, req.body);
    if (!session) return fail(res, 400, 'EXERCISE_UNAVAILABLE', 'This exercise is unavailable for tracking.');
    return send(res, session, 201);
}

export async function history(req: AuthRequest, res: Response) {
    return send(
        res,
        await getHistory(req.user!.id, Number(req.query.limit ?? 20), req.query.cursor as string | undefined),
    );
}

export async function activity(req: AuthRequest, res: Response) {
    return send(res, await getActivity(req.user!.id, Number(req.query.offset ?? 0)));
}

export function listExercises(req: AuthRequest, res: Response) {
    return send(
        res,
        listExercisePage(
            req.query.search as string | undefined,
            Number(req.query.offset ?? 0),
            Number(req.query.limit ?? 50),
        ),
    );
}
