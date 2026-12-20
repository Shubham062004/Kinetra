interface Store {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const limit = 50;
const chunkSize = 450; // Unicode code points. Even four-byte characters fit a 2 KB secure value.

// Write chunks before publishing the new index. A failed write leaves the last snapshot readable.
export function historyStore(store: Store, userId: string) {
  const key = 'coach_v2_' + userId;
  let writes = Promise.resolve();
  type Entry = [number, number];

  async function index(): Promise<Entry[]> {
    const raw = await store.getItem(key);
    if (!raw) return [];
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows) || rows.length > limit || !rows.every(row => Array.isArray(row) &&
      row.length === 2 && row.every(Number.isSafeInteger) && row[1] > 0 && row[1] <= 32)) {
      throw new Error('Invalid history index');
    }
    return rows;
  }

  const part = (id: number, n: number) => key + '_' + id + '_' + n;
  return {
    async read() {
      await writes;
      return Promise.all((await index()).map(async ([id, count]) => {
        const chunks = await Promise.all(Array.from({ length: count }, (_, n) => store.getItem(part(id, n))));
        if (chunks.includes(null)) throw new Error('Incomplete chat history');
        return JSON.parse(chunks.join('')) as unknown;
      }));
    },
    async clear() {
      const operation = writes.then(async () => {
        for (const [id, count] of await index()) {
          await Promise.all(Array.from({ length: count }, (_, n) => store.removeItem(part(id, n))));
        }
        await store.removeItem(key);
        await store.removeItem('ai_chat_history_' + userId);
      });
      writes = operation.catch(() => {});
      return operation;
    },
    append(message: unknown) {
      const operation = writes.then(async () => {
        const rows = await index();
        const id = (rows.at(-1)?.[0] ?? 0) + 1;
        const chars = Array.from(JSON.stringify(message));
        const count = Math.ceil(chars.length / chunkSize);
        if (count < 1 || count > 32) throw new Error('Invalid chat message size');
        for (let n = 0; n < count; n++) {
          await store.setItem(part(id, n), chars.slice(n * chunkSize, (n + 1) * chunkSize).join(''));
        }
        rows.push([id, count]);
        const removed = rows.length > limit ? rows.shift() : undefined;
        await store.setItem(key, JSON.stringify(rows));
        if (removed) {
          for (let n = 0; n < removed[1]; n++) await store.removeItem(part(removed[0], n));
        }
      });
      writes = operation.catch(() => {});
      return operation;
    },
  };
}
