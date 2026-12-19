import { angle, tilt, type Joint, type Point } from '../../../ml/geometry';

export type Stage = 'up' | 'down';
export type Direction = 'left' | 'right';
export type State = {
  reps: number;
  stage: Stage;
  side?: Direction;
  prevScore?: number;
  extreme?: number;
};
type Body = Record<Joint, Point>;
export interface Rule {
  cue: string;
  tip: string;
  joints: Joint[];
  penalty: number;
}

function rule(error: number, joints: Joint[], cue: string, tip: string): Rule {
  return { cue, tip, joints, penalty: Math.max(0, Math.min(60, Math.round(error * 2))) };
}

function alignment(body: Body, tolerance: number) {
  return rule(tilt(body.shoulder, body.hip) - tolerance, ['shoulder', 'hip'],
    'Keep your torso upright', 'Keep your shoulders over your hips as you move.');
}

function elbowAngle(body: Body) {
  return angle(body.shoulder, body.elbow, body.wrist);
}

function kneeAngle(body: Body) {
  return angle(body.hip, body.knee, body.ankle);
}

function raiseAngle(body: Body) {
  return angle(body.hip, body.shoulder, body.elbow);
}

function symmetry(value: number, other: Body | undefined, measure: (body: Body) => number, joints: Joint[]) {
  return rule(other ? Math.abs(value - measure(other)) - 15 : 0, joints,
    'Match both sides', 'Move both sides together through the same range.');
}

type Motion = {
  angle: number;
  down: boolean;
  up: boolean;
  rules: Rule[];
  direction: string;
  signal?: number;
  // The target is checked only on a reversal, never mid-rep.
  target: number;
  increasing?: boolean;
  range: Rule;
};

interface Exercise {
  needs: Joint[];
  measure: (body: Body, state: State, other?: Body) => Motion;
}

const arm: Joint[] = ['shoulder', 'elbow', 'wrist'];
const legs: Joint[] = ['hip', 'knee', 'ankle'];
const lower: Joint[] = ['shoulder', ...legs];

function squat(band: boolean): Exercise {
  return {
    needs: lower,
    measure(body, state, other) {
      const knee = kneeAngle(body);
      // A form deduction cannot trigger a rep. Use knee extension as the 0-100 signal.
      const signal = knee * 100 / 180;
      const prevScore = state.prevScore ?? 100;
      return {
        angle: knee, signal, down: band ? knee < 90 : signal < 55,
        up: band ? knee > 160 : signal >= 80 && (state.stage === 'down' || prevScore < 55),
        direction: (band ? knee < 90 : signal < 55) || state.stage === 'down' ? 'Stand tall' : 'Go lower',
        rules: [alignment(body, band ? 35 : 45), symmetry(knee, other, kneeAngle, legs)],
        target: band ? 90 : 99,
        range: rule(0, legs, 'Go lower', 'Bend both knees further before standing up.'),
      };
    },
  };
}

export const exercises: Record<string, Exercise> = {
  squats: squat(false),
  bandsquat: squat(true),
  pushup: {
    needs: [...arm, 'hip', 'ankle'],
    measure(body, state) {
      const elbow = elbowAngle(body);
      return {
        angle: elbow, down: elbow < 90, up: elbow > 160,
        direction: state.stage === 'down' ? 'Press up' : 'Lower your chest',
        rules: [
          rule(160 - angle(body.shoulder, body.hip, body.ankle), ['shoulder', 'hip', 'knee', 'ankle'],
            'Keep your body straight', 'Move your hips and shoulders together.'),
          rule(tilt(body.elbow, body.wrist) - 30, ['elbow', 'wrist'],
            'Stack elbows over wrists', 'Keep your forearms close to vertical.'),
        ],
        target: 90, range: rule(0, arm, 'Go lower', 'Lower your chest further before pressing up.'),
      };
    },
  },
  bicepcurl: {
    needs: arm,
    measure(body, state) {
      const elbow = elbowAngle(body);
      return {
        angle: elbow, down: elbow > 150, up: elbow < 60,
        direction: state.stage === 'down' ? 'Curl up' : 'Extend your arms',
        rules: [rule(tilt(body.shoulder, body.elbow) - 15, ['shoulder', 'elbow'],
          'Keep elbows still', 'Keep your upper arms close to your sides.')],
        target: 60, range: rule(0, arm, 'Curl higher', 'Bring your hand closer to your shoulder.'),
      };
    },
  },
  shoulderpress: {
    needs: arm,
    measure(body, state, other) {
      const elbow = elbowAngle(body);
      return {
        angle: elbow, down: elbow < 90, up: elbow > 150 && body.wrist.y < body.shoulder.y,
        direction: state.stage === 'down' ? 'Press overhead' : 'Lower to shoulder height',
        rules: [
          rule(tilt(body.elbow, body.wrist) - 20, ['elbow', 'wrist'],
            'Stack wrists over elbows', 'Press straight up with vertical forearms.'),
          symmetry(elbow, other, elbowAngle, arm),
        ],
        increasing: true, target: 150, range: rule(0, arm, 'Reach higher', 'Finish the press overhead.'),
      };
    },
  },
  bentoverrow: {
    needs: [...arm, 'hip'],
    measure(body, state) {
      const elbow = elbowAngle(body);
      const lean = tilt(body.shoulder, body.hip);
      return {
        angle: elbow, down: elbow > 150, up: elbow < 90,
        direction: state.stage === 'down' ? 'Pull up' : 'Extend your arms',
        rules: [rule(35 - lean, ['shoulder', 'hip'], 'Hinge at your hips', 'Hold your torso inclined through the pull.'),
          rule(tilt(body.elbow, body.wrist) - 40, ['elbow', 'wrist'],
            'Keep wrists below elbows', 'Pull your elbows back instead of curling your hands.')],
        target: 90, range: rule(0, arm, 'Pull higher', 'Bring your elbows back toward your ribs.'),
      };
    },
  },
  lateralraise: {
    needs: ['hip', ...arm],
    measure(body, state, other) {
      const lift = raiseAngle(body);
      return {
        angle: lift, down: lift < 30, up: lift > 80,
        direction: state.stage === 'down' ? 'Raise to shoulder height' : 'Lower slowly',
        rules: [
          rule(145 - elbowAngle(body), arm, 'Straighten your arms', 'Keep only a slight bend at the elbows.'),
          rule(lift - 100, ['shoulder', 'elbow'], 'Stop at shoulder height', 'Keep elbows level with shoulders at the top.'),
          symmetry(lift, other, raiseAngle, arm),
        ],
        increasing: true, target: 80, range: rule(0, arm, 'Raise higher', 'Lift your elbows to shoulder height.'),
      };
    },
  },
  deadlift: {
    needs: lower,
    measure(body, state) {
      const hip = angle(body.shoulder, body.hip, body.knee);
      return {
        angle: hip, down: hip <= 100, up: hip >= 160 && kneeAngle(body) >= 150,
        direction: state.stage === 'down' ? 'Stand tall' : 'Hinge at your hips',
        rules: [
          rule(tilt(body.knee, body.ankle) - 22, ['knee', 'ankle'],
            'Keep shins upright', 'Move your hips back as you hinge.'),
          rule(45 - hip, ['shoulder', 'hip'], 'Shorten the hinge', 'Stop before your chest meets your thighs.'),
        ],
        target: 100, range: rule(0, ['shoulder', 'hip'], 'Hinge further', 'Move your hips back before standing.'),
      };
    },
  },
  lunges: {
    needs: lower,
    measure(body, state) {
      const knee = kneeAngle(body);
      return {
        angle: knee, down: knee <= 100, up: knee >= 160,
        direction: state.stage === 'down' ? 'Return to standing' : 'Lower your hips',
        rules: [alignment(body, 20), rule(65 - knee, legs,
          'Reduce knee bend', 'Aim for a right angle at the bottom.')],
        target: 100, range: rule(0, legs, 'Go lower', 'Bend the front knee further before rising.'),
      };
    },
  },
};
