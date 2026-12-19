import { confidence, type Joint, type Point } from '../../../ml/geometry';
import { exercises, type Direction, type Rule, type State } from './rules';

export const initialState: State = { stage: 'up', reps: 0 };
export type Severity = Record<string, number>;
export interface Result {
  state: State;
  formAccuracy: number;
  feedback: string;
  severity: Severity;
  faults: Rule[];
  angle: number;
}

function visible(points: Point[], side: Direction, needs: Joint[]) {
  const body = {} as Record<Joint, Point>;
  let quality = 0;
  for (const joint of needs) {
    const point = points.find(p => p.name === side + '_' + joint);
    if (!point || !(point.score >= confidence) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
    body[joint] = point;
    quality += point.score;
  }
  return { side, body, quality };
}

// Null means the frame cannot contribute to reps, score or fault counts.
export function analyzeExercise(id: string, points: Point[], state: State): Result | null {
  const exercise = exercises[id];
  if (!exercise?.needs) return null;
  const left = visible(points, 'left', exercise.needs);
  const right = visible(points, 'right', exercise.needs);
  // Never complete a rep with the opposite limb.
  const selected = state.side === 'left' ? left : state.side === 'right' ? right :
    left && (!right || left.quality >= right.quality) ? left : right;
  if (!selected) return null;
  const other = selected === left ? right : left;
  const motion = exercise.measure(selected.body, state, other?.body);
  const { angle, rules, up, down, target, increasing } = motion;
  if (!Number.isFinite(angle) || rules.some(rule => !Number.isFinite(rule.penalty))) return null;
  const stage = down ? 'down' : up ? 'up' : state.stage;
  // Accept an immediately preceding bottom signal of zero, as well as a latched
  // bottom across intermediate frames during a slower rise.
  const prevScore = state.prevScore ?? 100;
  const counted = up && (state.stage === 'down' || (id === 'squats' && prevScore < 55));
  const descendingFirst = ['squats', 'bandsquat', 'pushup', 'deadlift', 'lunges'].includes(id);
  const tracking = state.stage === (descendingFirst ? 'up' : 'down');
  let extreme: number | undefined;
  if (tracking && !counted && stage === state.stage) {
    const best = state.extreme ?? angle;
    extreme = increasing ? Math.max(best, angle) : Math.min(best, angle);
    const reversed = increasing ? best - angle : angle - best;
    const shortfall = increasing ? target - best : best - target;
    if (reversed > 8 && shortfall > 0) {
      rules.push({ ...motion.range, penalty: Math.min(50, Math.ceil(shortfall)) });
      extreme = angle;
    }
  }
  const faults = rules.filter(rule => rule.penalty > 0).sort((a, b) => b.penalty - a.penalty);
  const severity: Severity = {};
  let penalty = 0;
  for (const fault of faults) {
    penalty += fault.penalty;
    for (const joint of fault.joints) {
      const name = selected.side + '_' + joint;
      severity[name] = Math.max(severity[name] ?? 0, fault.penalty);
    }
  }
  return {
    state: {
      stage, reps: state.reps + Number(counted), prevScore: motion.signal,
      side: stage === 'down' ? selected.side : undefined, extreme,
    },
    angle: Math.round(angle), faults, severity, formAccuracy: Math.max(0, 100 - penalty),
    feedback: faults[0]?.cue ?? (counted ? 'Rep complete' : motion.direction),
  };
}

export type Fault = { cue: string; tip: string; count: number };

export class WorkoutStats {
  private sum = 0;
  private samples = 0;
  private previous = new Set<string>();
  private occurrences = new Map<string, Fault>();

  record(result: Result) {
    this.sum += result.formAccuracy;
    this.samples++;
    // A sustained correction counts once, independent of capture speed.
    for (const { cue, tip } of result.faults) {
      if (this.previous.has(cue)) continue;
      const count = this.occurrences.get(cue)?.count ?? 0;
      this.occurrences.set(cue, { cue, tip, count: count + 1 });
    }
    this.previous = new Set(result.faults.map(fault => fault.cue));
  }

  get average() {
    return this.samples ? Math.round(this.sum / this.samples) : null;
  }

  get topFaults() {
    return [...this.occurrences.values()].sort((a, b) => b.count - a.count).slice(0, 2);
  }
}
