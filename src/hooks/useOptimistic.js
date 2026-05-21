import { useState, useCallback, useRef } from "react";

/**
 * Optimistic UI hook for social actions.
 *
 * Usage:
 *   const { value, isPending, trigger } = useOptimistic(initialValue, asyncFn);
 *   // trigger(optimisticValue) → immediately shows optimisticValue,
 *   // then runs asyncFn. If asyncFn throws, reverts to previous value.
 *
 * Example:
 *   const { value: count, trigger } = useOptimistic(prayer.praying_count, async (newCount) => {
 *     await base44.entities.PeticionOracion.update(prayer.id, { praying_count: newCount });
 *   });
 *   <button onClick={() => trigger(count + 1)}>🙏 {count}</button>
 */
export default function useOptimistic(initialValue, asyncFn) {
  const [value, setValue] = useState(initialValue);
  const [isPending, setIsPending] = useState(false);
  const prevRef = useRef(initialValue);

  // Keep in sync if parent re-renders with new initial value
  const lastInitial = useRef(initialValue);
  if (initialValue !== lastInitial.current && !isPending) {
    lastInitial.current = initialValue;
    setValue(initialValue);
    prevRef.current = initialValue;
  }

  const trigger = useCallback(async (optimisticValue) => {
    prevRef.current = value;
    setValue(optimisticValue);
    setIsPending(true);
    try {
      await asyncFn(optimisticValue);
      lastInitial.current = optimisticValue;
    } catch {
      setValue(prevRef.current);
    }
    setIsPending(false);
  }, [value, asyncFn]);

  return { value, isPending, trigger, setValue };
}