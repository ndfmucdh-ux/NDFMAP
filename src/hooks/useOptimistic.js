import { useState, useCallback, useRef, useEffect } from "react";

const apply = (change, value) => typeof change === "function" ? change(value) : change;

/** Pending changes overlay confirmed state; each request commits or rolls back independently. */
export default function useOptimistic(initialValue, asyncFn) {
  const [value, render] = useState(initialValue);
  const [isPending, setPending] = useState(false);
  const confirmed = useRef(initialValue);
  const pending = useRef(new Map());
  const publish = useCallback(() => {
    let next = confirmed.current;
    pending.current.forEach(change => { next = apply(change, next); });
    render(next);
    setPending(pending.current.size > 0);
  }, []);
  const setValue = useCallback(change => {
    confirmed.current = apply(change, confirmed.current);
    publish();
  }, [publish]);

  useEffect(() => { setValue(initialValue); }, [initialValue, setValue]);

  const trigger = useCallback(async (change, persist = asyncFn, key = "default") => {
    if (pending.current.has(key)) return { ok: false, skipped: true };
    pending.current.set(key, change);
    publish();
    try {
      const result = await persist(apply(change, confirmed.current));
      confirmed.current = apply(result === undefined ? change : result, confirmed.current);
      pending.current.delete(key);
      publish();
      return { ok: true };
    } catch (error) {
      pending.current.delete(key);
      publish();
      return { ok: false, error };
    }
  }, [asyncFn, publish]);

  return { value, isPending, trigger, setValue };
}