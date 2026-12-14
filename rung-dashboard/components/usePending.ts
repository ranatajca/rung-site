import { useCallback, useState } from "react";

/**
 * Tracks which actions are in flight so their buttons can show a loading/disabled state.
 * `run("approve:pm1", () => onApprove("pm1"))` marks the key pending until the callback settles.
 */
export function usePending() {
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const run = useCallback(async (key: string, fn: () => void | Promise<unknown>) => {
    setPending((p) => ({ ...p, [key]: true }));
    try {
      await fn();
    } finally {
      setPending((p) => {
        const next = { ...p };
        delete next[key];
        return next;
      });
    }
  }, []);
  const isPending = useCallback((key: string) => Boolean(pending[key]), [pending]);
  const anyPending = Object.keys(pending).length > 0;
  return { run, isPending, anyPending };
}
