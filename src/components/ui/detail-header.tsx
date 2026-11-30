"use client";

import type { ReactNode } from "react";
import { useArtworkPalette } from "@/hooks/use-artwork-palette";

interface DetailHeaderProps {
  label: string;
  title: string;
  cover: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  tintUrl?: string; // artwork to take a header color from
}

export function DetailHeader({
  label,
  title,
  cover,
  meta,
  actions,
  tintUrl,
}: DetailHeaderProps) {
  const palette = useArtworkPalette(tintUrl ?? null);

  return (
    <div
      className="-mx-4 -mt-6 mb-2 px-4 pb-1 pt-6 md:-mx-8 md:px-8"
      style={
        palette
          ? {
              backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${palette.accent} 40%, transparent), transparent 90%)`,
            }
          : undefined
      }
    >
      <header className="flex flex-col items-center gap-6 md:flex-row md:items-end">
        <div className="size-48 shrink-0 md:size-56">{cover}</div>
        <div className="min-w-0 flex-1 text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            {label}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-5xl">
            {title}
          </h1>
          {meta ? <div className="mt-2 text-sm text-muted">{meta}</div> : null}
        </div>
      </header>
      {actions ? (
        <div className="my-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
