const assert = require('node:assert/strict');
const { historyStore } = require('@/features/coach/services/historyStore');

test('keeps only the last 50 messages, in order, isolated by account, across restarts', async () => {
  const values = new Map();
  const store = {
    getItem: async key => values.get(key) ?? null,
    setItem: async (key, value) => {
      assert.ok(Buffer.byteLength(value) < 2048);
      values.set(key, value);
    },
    removeItem: async key => values.delete(key),
  };
  const history = historyStore(store, 'a');
  const entries = Array.from({ length: 60 }, (_, i) => ({ role: 'user', content: String(i) + '\u6f22'.repeat(900) }));
  await Promise.all(entries.map(entry => history.append(entry)));
  assert.deepEqual(await historyStore(store, 'a').read(), entries.slice(-50));
  assert.deepEqual(await historyStore(store, 'b').read(), []);
  assert.equal(values.has('coach_v2_a_10_0'), false);
  store.setItem = async () => { throw Error('storage unavailable'); };
  await assert.rejects(history.append(entries[0]));
  assert.deepEqual(await history.read(), entries.slice(-50));
});

test('clearing a deleted account erases its index and every saved chunk', async () => {
  const values = new Map();
  const store = {
    getItem: async key => values.get(key) ?? null,
    setItem: async (key, value) => values.set(key, value),
    removeItem: async key => values.delete(key),
  };
  const history = historyStore(store, 'a');
  await history.append({ content: 'sample '.repeat(200) });
  await historyStore(store, 'b').append({ content: 'separate' });
  await history.clear();
  assert.ok(![...values.keys()].some(key => key === 'coach_v2_a' || key.startsWith('coach_v2_a_')));
  assert.deepEqual(await history.read(), []);
  assert.deepEqual(await historyStore(store, 'b').read(), [{ content: 'separate' }]);
});
