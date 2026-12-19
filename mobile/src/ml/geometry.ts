export type Joint = 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle';
export type Point = { x: number; y: number; score: number; name: string };
export const confidence = 0.3;

// Coordinates must have the same scale on both axes (image pixels).
export function angle(a: Point, b: Point, c: Point) {
  const ax = a.x - b.x, ay = a.y - b.y;
  const cx = c.x - b.x, cy = c.y - b.y;
  if ((!ax && !ay) || (!cx && !cy)) return NaN;
  return Math.atan2(Math.abs(ax * cy - ay * cx), ax * cx + ay * cy) * 180 / Math.PI;
}

export function tilt(a: Point, b: Point) {
  return Math.atan2(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * 180 / Math.PI;
}
