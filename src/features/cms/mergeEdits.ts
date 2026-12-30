function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Takes over the server's version without losing what was typed in the meantime:
 * a field that changed since `sent` keeps its current value, every other field comes from `saved`.
 */
export function mergeEdits<T extends object>(sent: T, current: T, saved: T): T {
  if (current === sent) return saved;

  const from = sent as Record<string, unknown>;
  const next = { ...saved } as Record<string, unknown>;
  for (const [key, value] of Object.entries(current)) {
    if (JSON.stringify(value) === JSON.stringify(from[key])) continue;
    const savedValue = next[key];
    next[key] =
      isPlainObject(value) && isPlainObject(from[key]) && isPlainObject(savedValue)
        ? mergeEdits(from[key], value, savedValue)
        : value;
  }
  return next as T;
}
