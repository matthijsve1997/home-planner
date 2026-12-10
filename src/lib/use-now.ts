"use client";

import { useSyncExternalStore } from "react";
import { Temporal } from "@/domain/tijd";

/*
 * Shared clock for all components. Returns `null` during server render and
 * hydration, so time-dependent UI never mismatches and prerendering stays static.
 */
const TICK_MS = 30_000;
let current: Temporal.Instant | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function tick() {
  current = Temporal.Now.instant();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(tick, TICK_MS);
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
      document.removeEventListener("visibilitychange", tick);
    }
  };
}

function getSnapshot() {
  if (!current) current = Temporal.Now.instant();
  return current;
}

export function useNow(): Temporal.Instant | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
