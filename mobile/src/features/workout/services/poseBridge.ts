import { z } from 'zod';

const keypoint = z.object({
  name: z.string().min(1).max(32),
  x: z.number().min(-1000).max(1000),
  y: z.number().min(-1000).max(1000),
  score: z.number().min(0).max(1),
});

const message = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('frame'),
    id: z.int().positive(),
    width: z.int().min(1).max(192),
    height: z.int().min(1).max(192),
    inferenceMs: z.number().nonnegative(),
    points: z.array(keypoint).max(17),
  }),
  z.object({ type: z.enum(['model', 'ready', 'error']) }),
]);

type Message = z.infer<typeof message>;
export type Detection = Omit<Extract<Message, { type: 'frame' }>, 'type'>;

export function parsePoseMessage(raw: string): Message | null {
  if (raw.length > 8192) return null;
  try {
    const parsed = message.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function allowPoseNavigation(url: string) {
  return url === 'about:blank';
}
