import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const POLL_INTERVAL = 120_000; // 2 minutes
let cachedCount = 0;
let listeners = new Set();
let intervalId = null;
let currentEmail = null;

function notifyAll(count) {
  cachedCount = count;
  listeners.forEach(fn => fn(count));
}

function startPolling(email) {
  if (intervalId && currentEmail === email) return;
  currentEmail = email;
  clearInterval(intervalId);

  const poll = () => {
    base44.entities.Notificacion.list("-date", 30)
      .then(res => {
        const my = res.filter(n => !n.user_email || n.user_email === email);
        notifyAll(my.filter(n => !n.read).length);
      })
      .catch(() => {});
  };

  poll();
  intervalId = setInterval(poll, POLL_INTERVAL);
}

function stopPolling() {
  clearInterval(intervalId);
  intervalId = null;
  currentEmail = null;
}

/**
 * Shared hook for unread notification count.
 * Multiple components can call this — only one polling loop runs.
 */
export default function useUnreadNotifications(user) {
  const [count, setCount] = useState(cachedCount);

  useEffect(() => {
    if (!user?.email) return;
    listeners.add(setCount);
    startPolling(user.email);

    return () => {
      listeners.delete(setCount);
      if (listeners.size === 0) stopPolling();
    };
  }, [user?.email]);

  return count;
}