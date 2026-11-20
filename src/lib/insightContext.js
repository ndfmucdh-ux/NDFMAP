import { useSyncExternalStore } from "react";

let ctx = { type: "general", data: "" };
const listeners = new Set();

export function setInsightContext(next) {
  ctx = next;
  listeners.forEach((l) => l());
}

export function useInsightContextValue() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => ctx);
}