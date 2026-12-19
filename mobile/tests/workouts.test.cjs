const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyzeExercise, initialState, WorkoutStats } = require('../dist/tests/features/workout/ml/exerciseEngine');
const { angle } = require('../dist/tests/features/workout/ml/geometry');
const catalog = require('../src/features/workout/config/exercises.json');

function point(x, y) { return { x, y, score: 0.95 }; }
function vector(degrees) {
  const r = degrees * Math.PI / 180;
  return [Math.sin(r), Math.cos(r)];
}
function pose(id, degrees, bad = false, side = 'left') {
  const [x, y] = vector(degrees);
  const joints = {};
  if (['squats', 'bandsquat', 'lunges'].includes(id)) {
    Object.assign(joints, {
      shoulder: bad ? [-1, 0] : [0, -1], hip: [0, 0], knee: [x, -y], ankle: [x, 1-y],
    });
  } else if (id === 'deadlift') {
    Object.assign(joints, { shoulder: [x, y], hip: [0, 0], knee: [0, 1], ankle: bad && degrees < 150 ? [1, 1] : [0, 2] });
  } else if (id === 'lateralraise') {
    Object.assign(joints, { hip: [0, 1], shoulder: [0, 0], elbow: [x, y], wrist: bad ? [x+y, y-x] : [2*x, 2*y] });
  } else if (id === 'bicepcurl') {
    Object.assign(joints, { shoulder: [0, 0], elbow: bad ? [1, 0] : [0, 1], wrist: bad ? [1-y, x] : [x, 1-y] });
  } else if (id === 'shoulderpress') {
    Object.assign(joints, { shoulder: bad ? [y, x] : [x, -y], elbow: [0, 0], wrist: bad ? [1, 0] : [0, -1] });
  } else {
    Object.assign(joints, {
      shoulder: [x, y], elbow: [0, 0], wrist: [0, 1],
      hip: bad ? [x, y+1] : [x+1, y], ankle: [x+2, y],
    });
  }
  return Object.entries(joints).map(([joint, coords]) => ({ ...point(...coords), name: side + '_' + joint }));
}

test('angles cover straight, right, mirrored, acute and degenerate joints', () => {
  const a = point(1,0), b = point(0,0);
  assert.equal(angle(a,b,point(-1,0)), 180);
  assert.equal(angle(a,b,point(0,1)), 90);
  assert.equal(angle(a,b,point(0,-1)), 90);
  assert.equal(angle(a,b,point(1,1)), 45);
  assert.ok(Number.isNaN(angle(a,b,b)));
});

const cases = {
  pushup: [175, 80, 115],
  squats: [175, 80, 130],
  bandsquat: [175, 80, 115],
  lunges: [175, 90, 120],
  deadlift: [175, 85, 125],
  bicepcurl: [170, 45, 75],
  bentoverrow: [170, 75, 105],
  lateralraise: [10, 90, 65],
  shoulderpress: [75, 170, 135],
};

test('every available exercise is covered', () => {
  assert.deepEqual(catalog.filter(e => e.ready && e.aiTracked).map(e => e.id).sort(), Object.keys(cases).sort());
});

function run(id, values, bad = false) {
  let state = initialState;
  return values.map(value => {
    const result = analyzeExercise(id, pose(id, value, bad), state);
    assert.ok(result);
    state = result.state;
    return result;
  });
}

for (const [id, [start, target, shallow]] of Object.entries(cases)) {
  const cycle = [start, shallow, target, target, shallow, start, start];
  test(id + ' counts one full rep even with intermediate and held frames', () => {
    const frames = run(id, cycle);
    assert.equal(frames.at(-1).state.reps, 1);
    assert.ok(frames.every(frame => frame.formAccuracy === 100));
  });
  test(id + ' separates rep count and average form over five cycles', () => {
    const sequence = Array(5).fill(cycle).flat();
    const good = run(id, sequence);
    const poor = run(id, sequence, true);
    const goodStats = new WorkoutStats(), poorStats = new WorkoutStats();
    for (const frame of good) goodStats.record(frame);
    for (const frame of poor) poorStats.record(frame);
    assert.equal(good.at(-1).state.reps, 5);
    assert.equal(poor.at(-1).state.reps, 5);
    assert.ok(poorStats.average < goodStats.average);
    assert.ok(poorStats.topFaults.length > 0);
  });
  test(id + ' rejects a shallow rep and gives a range cue', () => {
    const frames = run(id, [start, shallow, start]);
    assert.equal(frames.at(-1).state.reps, 0);
    assert.ok(frames.at(-1).faults.length);
  });
  test(id + ' detects poor alignment during motion', () => {
    const frames = run(id, cycle, true);
    assert.ok(frames.every(frame => frame.formAccuracy >= 0 && frame.formAccuracy <= 100));
    assert.ok(frames.some(frame => frame.formAccuracy < 100 && frame.faults[0]?.tip && frame.feedback));
  });
  test(id + ' skips an uncertain joint on the active side', () => {
    const state = run(id, [start, target]).find(f => f.state.stage === 'down').state;
    const points = pose(id, start);
    points[0].score = 0.29;
    assert.equal(analyzeExercise(id, [...points, ...pose(id, start, false, 'right')], state), null);
  });
}

test('a zero previous squat signal is preserved and can only count once', () => {
  const previous = { ...initialState, prevScore: 0 };
  const standing = pose('squats', 175);
  const result = analyzeExercise('squats', standing, previous);
  assert.equal(result.state.reps, 1);
  assert.equal(analyzeExercise('squats', standing, result.state).state.reps, 1);
});

test('row without a hip is skipped', () => {
  assert.equal(analyzeExercise('bentoverrow', pose('bentoverrow', 170).filter(p => !p.name.endsWith('hip')), initialState), null);
});
test('band squat asks for depth on descent only', () => {
  const frames = run('bandsquat', [175, 120, 80, 120]);
  assert.equal(frames[1].feedback, 'Go lower');
  assert.equal(frames[3].feedback, 'Stand tall');
});
test('session counts separate fault episodes and preserves zero scores', () => {
  const stats = new WorkoutStats();
  assert.equal(stats.average, null);
  const bad = run('bicepcurl', [170], true)[0];
  stats.record({ ...bad, formAccuracy: 0 });
  assert.equal(stats.average, 0);
  stats.record(bad);
  stats.record(run('bicepcurl', [170])[0]);
  stats.record(bad);
  assert.equal(stats.topFaults[0].count, 2);
});

test('top two corrections are sorted by distinct episodes', () => {
  const stats = new WorkoutStats();
  const clear = run('bicepcurl', [170])[0];
  for (const [id, value] of [['bicepcurl', 170], ['pushup', 80], ['bentoverrow', 170],
    ['bicepcurl', 170], ['pushup', 80], ['pushup', 80]]) {
    stats.record(run(id, [value], true)[0]);
    stats.record(clear);
  }
  assert.deepEqual(stats.topFaults.map(fault => [fault.cue, fault.count]),
    [['Keep your body straight', 3], ['Keep elbows still', 2]]);
});

test('a valid right-side rep is accepted at the minimum confidence', () => {
  let state = initialState;
  for (const value of [175, 80, 175]) {
    const points = pose('pushup', value, false, 'right').map(point => ({ ...point, score: 0.3 }));
    state = analyzeExercise('pushup', points, state).state;
  }
  assert.equal(state.reps, 1);
});
