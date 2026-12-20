const assert = require('node:assert/strict');
const { createQueue } = require('@/features/workout/services/pending');

function memory() {
  const map = new Map();
  return {
    getAllKeys: async () => [...map.keys()],
    setItem: async (k, v) => map.set(k, v),
    getItem: async k => map.get(k) ?? null,
    removeItem: async k => map.delete(k),
  };
}
const session = { requestId: 'first', exerciseId: 'squats', durationSeconds: 24,
  formScore: 0, totalReps: 5, completedAt: '2026-11-01T00:00:00.000Z' };

test('failed saves survive restart and only replay for the owner with original time and ID', async () => {
  const storage = memory();
  const queue = createQueue(storage, async () => { throw Error('offline'); });
  const upload = await queue.enqueue('a', session);
  assert.equal(await upload(), false);
  const calls = [];
  const restarted = createQueue(storage, async (owner, input) => calls.push({owner, input}));
  await restarted.retry('b');
  assert.equal(calls.length, 0);
  assert.deepEqual(await restarted.retry('a'), { saved: 1, pending: 0 });
  assert.deepEqual(await restarted.retry('a'), { saved: 0, pending: 0 });
  assert.deepEqual(calls, [{owner: 'a', input: session}]);
});

test('concurrent workouts persist independently and storage failures reach the caller', async () => {
  const storage = memory();
  const queue = createQueue(storage, async () => {});
  await Promise.all([queue.enqueue('a', session), queue.enqueue('a', {...session, requestId: 'second'})]);
  assert.deepEqual(await queue.retry('a'), {saved: 2, pending: 0});
  storage.setItem = async () => { throw Error('full'); };
  await assert.rejects(queue.enqueue('a', session), /full/);
});

test('clearing a deleted account removes its pending workouts only', async () => {
  const storage = memory();
  const queue = createQueue(storage, async () => {});
  await queue.enqueue('a', session);
  await queue.enqueue('b', session);
  await queue.clear('a');
  assert.deepEqual(await queue.retry('a'), { saved: 0, pending: 0 });
  assert.deepEqual(await queue.retry('b'), { saved: 1, pending: 0 });
});
