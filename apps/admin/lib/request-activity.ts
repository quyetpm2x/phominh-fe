export interface RequestActivity {
  reads: number;
  writes: number;
}
const idle: RequestActivity = { reads: 0, writes: 0 };
let snapshot = idle;
const listeners = new Set<() => void>();
const mutations = new Map<string, Promise<unknown>>();
export const requestActivity = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => snapshot,
  getServerSnapshot: () => idle,
};
function change(kind: keyof RequestActivity, delta: number) {
  snapshot = { ...snapshot, [kind]: snapshot[kind] + delta };
  for (const listener of listeners) listener();
}
/** Theo dõi tới khi đọc xong response; gộp mutation trùng đang chạy để không gửi hai lần. */
export function trackRequest<T>(
  kind: keyof RequestActivity,
  work: () => Promise<T>,
  mutationKey?: string,
): Promise<T> {
  if (mutationKey) {
    const existing = mutations.get(mutationKey);
    if (existing) return existing as Promise<T>;
  }
  change(kind, 1);
  const pending = Promise.resolve()
    .then(work)
    .finally(() => {
      change(kind, -1);
      if (mutationKey) mutations.delete(mutationKey);
    });
  if (mutationKey) mutations.set(mutationKey, pending);
  return pending;
}
