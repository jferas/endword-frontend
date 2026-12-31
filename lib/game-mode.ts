"use client";

import { useSyncExternalStore } from "react";

const TAPS_REQUIRED = 2;
const MAX_TAP_GAP_MS = 1500;

// Held in memory only, so a page reload returns to demo mode.
let gameMode = false;
let taps = 0;
let lastTap = 0;
const listeners = new Set<() => void>();

export function tapTitle(): void {
  const now = Date.now();
  taps = now - lastTap <= MAX_TAP_GAP_MS ? taps + 1 : 1;
  lastTap = now;
  if (!gameMode && taps >= TAPS_REQUIRED) {
    gameMode = true;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGameMode(): boolean {
  return useSyncExternalStore(subscribe, () => gameMode, () => false);
}
