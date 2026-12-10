"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

/** One message at a time, e.g. "Afspraak verwijderd · Ongedaan maken" (PRD FR-A11). */
type Toast = { id: number; message: string; action?: { label: string; onClick: () => void } };

let current: Toast | null = null;
let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showToast(message: string, action?: Toast["action"], durationMs = 10_000) {
  clearTimeout(timer);
  current = { id: nextId++, message, action };
  emit();
  timer = setTimeout(dismissToast, durationMs);
}

export function dismissToast() {
  clearTimeout(timer);
  current = null;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function Toaster() {
  const toast = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4"
    >
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-foreground px-4 py-3 text-sm text-background shadow-lg"
        >
          <span className="flex-1">{toast.message}</span>
          {toast.action && (
            <Button
              variant="ghost"
              className="h-9 text-background hover:bg-background/15 hover:text-background"
              onClick={() => {
                toast.action!.onClick();
                dismissToast();
              }}
            >
              {toast.action.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
