"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Last resort if saved data is what's breaking the app
  const resetSavedData = (): void => {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("soundwave-")) localStorage.removeItem(key);
      }
    } catch {
      // storage unavailable; a reload is all we can do
    }
    window.location.reload();
  };

  return (
    <EmptyState
      icon={TriangleAlert}
      title="Something went wrong"
      description="That page hit an unexpected problem. Trying again usually fixes it."
    >
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white"
        >
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </button>
        <button
          type="button"
          onClick={resetSavedData}
          className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-surface-2"
        >
          Reset saved data
        </button>
      </div>
      <p className="max-w-sm text-xs text-muted">
        Resetting clears your playlists, likes, history and settings on this
        device.
      </p>
    </EmptyState>
  );
}
