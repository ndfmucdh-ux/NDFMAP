import { lazy } from "react";

const wait = (ms) => new Promise(resolve => window.setTimeout(resolve, ms));

export default function lazyWithRetry(importer, options = {}) {
  const retries = options.retries ?? 2;
  const delay = options.delay ?? 350;

  return lazy(async () => {
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await importer();
      } catch (error) {
        lastError = error;
        const message = String(error?.message || "");
        const isChunkIssue = /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(message);

        if (!isChunkIssue || attempt === retries) break;
        await wait(delay * (attempt + 1));
      }
    }

    console.error("Lazy route failed to load:", lastError);
    throw lastError;
  });
}