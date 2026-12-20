export interface SessionInput {
  exerciseId: string;
  requestId: string;
  totalReps: number;
  durationSeconds: number;
  formScore: number | null;
  completedAt: string;
}

interface Storage {
  getAllKeys(): Promise<readonly string[]>;
  setItem(key: string, value: string): Promise<unknown>;
  getItem(key: string): Promise<string | null>;
  removeItem(key: string): Promise<unknown>;
}

// One key per request prevents simultaneous saves from overwriting each other.
export function createQueue(storage: Storage, upload: (userId: string, input: SessionInput) => Promise<unknown>) {
  const prefix = (id: string) => 'workouts:v1:' + id + ':';
  const syncing = new Map<string, Promise<boolean>>();
  function send(userId: string, key: string, input: SessionInput) {
    const existing = syncing.get(key);
    if (existing) return existing;
    const task = upload(userId, input)
      .then(() => storage.removeItem(key))
      .then(() => true)
      .catch(() => false)
      .finally(() => syncing.delete(key));
    syncing.set(key, task);
    return task;
  }
  return {
    async enqueue(userId: string, input: SessionInput) {
      const key = prefix(userId) + input.requestId;
      await storage.setItem(key, JSON.stringify(input));
      return () => send(userId, key, input);
    },
    async clear(userId: string) {
      const keys = (await storage.getAllKeys()).filter(key => key.startsWith(prefix(userId)));
      await Promise.all(keys.map(key => storage.removeItem(key)));
    },
    async retry(userId: string) {
      const keys = (await storage.getAllKeys()).filter(key => key.startsWith(prefix(userId)));
      let saved = 0, pending = 0;
      for (const key of keys) {
        try {
          const serialized = await storage.getItem(key);
          if (serialized === null) continue;
          const input: SessionInput = JSON.parse(serialized);
          if (prefix(userId) + input.requestId !== key || !await send(userId, key, input)) pending++;
          else saved++;
        } catch {
          pending++;
        }
      }
      return { saved, pending };
    },
  };
}
