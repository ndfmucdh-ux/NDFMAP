import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

//Create a client with authentication required
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl
});

/* ════════════════════════════════════════════════════════════════
   Global 429 Rate-Limit Guard
   ────────────────────────────────────────────────────────────────
   Several heavy pages (e.g. /perfil) mount ~15 widgets that each fire
   their own entity queries on mount, producing 40+ concurrent Base44
   requests instantly. That burst trips the API rate limit → "Rate
   limit exceeded" (HTTP 429).

   This wrapper transparently retries any rate-limited call with
   exponential backoff + jitter, so a burst simply waits a moment and
   succeeds instead of throwing. It also caps in-flight requests with a
   lightweight concurrency limiter to smooth out the initial spike.
   No widget code needs to change.
════════════════════════════════════════════════════════════════ */

const MAX_CONCURRENT = 6;
const MAX_RETRIES = 4;
let active = 0;
const queue = [];

function pump() {
  if (active >= MAX_CONCURRENT || queue.length === 0) return;
  active++;
  const { fn, resolve, reject } = queue.shift();
  fn().then(resolve, reject).finally(() => {
    active--;
    pump();
  });
}

function schedule(fn) {
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject });
    pump();
  });
}

function isRateLimit(err) {
  const status = err?.status || err?.response?.status;
  const msg = (err?.message || '').toLowerCase();
  return status === 429 || msg.includes('rate limit');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withRetry(fn) {
  return schedule(async () => {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err) {
        if (!isRateLimit(err) || attempt >= MAX_RETRIES) throw err;
        // exponential backoff with jitter: ~400ms, 800ms, 1600ms, 3200ms
        const delay = 400 * 2 ** attempt + Math.random() * 300;
        attempt++;
        await sleep(delay);
      }
    }
  });
}

/* Wrap a single object's function properties so each call goes through withRetry. */
function wrapMethods(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  return new Proxy(obj, {
    get(target, prop) {
      const value = target[prop];
      if (typeof value === 'function') {
        // Realtime subscriptions return a synchronous cleanup function for useEffect.
        // Queuing one turns that function into a Promise and crashes React on unmount.
        if (prop === 'subscribe') return value.bind(target);
        return (...args) => withRetry(() => value.apply(target, args));
      }
      return value;
    },
  });
}

/* Wrap base44.entities so every entity (e.g. base44.entities.User.list) is guarded. */
if (base44?.entities) {
  base44.entities = new Proxy(base44.entities, {
    get(target, entityName) {
      const entity = target[entityName];
      if (entity && typeof entity === 'object') return wrapMethods(entity);
      return entity;
    },
  });
}

/* Wrap base44.functions.invoke so backend function calls also retry on 429. */
if (base44?.functions?.invoke) {
  const originalInvoke = base44.functions.invoke.bind(base44.functions);
  base44.functions.invoke = (...args) => withRetry(() => originalInvoke(...args));
}