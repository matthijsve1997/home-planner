"use client";

import { useEffect } from "react";

/** Registers /sw.js in production only; a dev service worker caches stale bundles. */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Not fatal: the app works without offline support.
    });
  }, []);
  return null;
}
