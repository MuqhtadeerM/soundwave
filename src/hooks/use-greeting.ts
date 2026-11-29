"use client";

import { useSyncExternalStore } from "react";

const subscribe = (): (() => void) => () => undefined;

function clientGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/** Server and first paint say "Welcome back"; the browser then swaps in the real greeting. */
export function useGreeting(): string {
  return useSyncExternalStore(subscribe, clientGreeting, () => "Welcome back");
}
