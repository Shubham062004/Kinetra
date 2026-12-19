import { Response } from 'express';
import { ApiResponse } from '../shared/data';

export function send<T>(res: Response<ApiResponse<T>>, data: T, status = 200) {
    return res.status(status).json({ success: true, data });
}

export function fail(res: Response, status: number, code: string, message: string) {
    return res.status(status).json({ success: false, error: { code, message } });
}
