"use client";

import { useEffect } from "react";
import { selectCurrentTrack, usePlayerStore } from "@/store/player-store";
import { useUiStore } from "@/store/ui-store";

const SEEK_STEP = 5; // seconds
const VOLUME_STEP = 0.05;
const ARROWS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

/** Fields where typing must never trigger a shortcut. */
function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  )
    return true;
  if (target instanceof HTMLInputElement) {
    return ![
      "range",
      "checkbox",
      "radio",
      "button",
      "submit",
      "reset",
      "file",
    ].includes(target.type);
  }
  return false;
}

/** Space would activate these natively, so we leave it alone. */
const isActivatable = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.closest(
    'button, a[href], summary, [role="button"], [role="menuitem"]',
  ) !== null;

/** Widgets that use the arrow keys themselves: sliders, menus, drag-to-reorder handles. */
const usesArrowKeys = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.closest(
    'input[type="range"], [role="menu"], [role="listbox"], [aria-roledescription="sortable"]',
  ) !== null;

export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTextEntry(e.target)) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.repeat && !ARROWS.includes(e.key)) return;

      const player = usePlayerStore.getState();
      const hasTrack = selectCurrentTrack(player) !== null;

      switch (e.key) {
        case " ":
          if (!hasTrack || isActivatable(e.target)) return;
          e.preventDefault();
          player.togglePlay();
          return;
        case "ArrowRight":
        case "ArrowLeft":
          if (!hasTrack || usesArrowKeys(e.target)) return;
          e.preventDefault();
          player.seek(
            player.currentTime +
              (e.key === "ArrowRight" ? SEEK_STEP : -SEEK_STEP),
          );
          return;
        case "ArrowUp":
        case "ArrowDown":
          if (usesArrowKeys(e.target)) return;
          e.preventDefault();
          player.setVolume(
            player.volume + (e.key === "ArrowUp" ? VOLUME_STEP : -VOLUME_STEP),
          );
          return;
        case "n":
        case "N":
          if (hasTrack) player.next();
          return;
        case "p":
        case "P":
          if (hasTrack) player.previous();
          return;
        case "m":
        case "M":
          player.toggleMute();
          return;
        case "?":
          e.preventDefault();
          useUiStore.getState().setShortcutsOpen(true);
          return;
        default:
          return;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
}
