"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { Artwork } from "@/components/ui/artwork";
import { cn } from "@/lib/utils/cn";

// Visible on hover/focus; always visible on touch screens, which have no hover
const PLAY_CHIP =
  "grid size-11 place-items-center rounded-full bg-accent text-white shadow-lg transition-all translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100";

interface MediaCardProps {
  title: string;
  subtitle?: string;
  imageUrl: string;
  onPlay: () => void;
  playLabel?: string;
  href?: string; // when set, the card navigates and the corner button plays
  round?: boolean;
}

export function MediaCard({
  title,
  subtitle,
  imageUrl,
  onPlay,
  playLabel,
  href,
  round = false,
}: MediaCardProps) {
  const label = playLabel ?? `Play ${title}`;
  const body = (
    <>
      <Artwork
        src={imageUrl}
        alt=""
        className={cn(
          "aspect-square w-full shadow-lg",
          round ? "rounded-full" : "rounded-xl",
        )}
      />
      <p className="mt-3 truncate font-semibold">{title}</p>
      {subtitle ? (
        <p className="truncate text-sm text-muted">{subtitle}</p>
      ) : null}
    </>
  );
  const icon = (
    <Play className="size-5 translate-x-px fill-current" aria-hidden />
  );

  return (
    <div className="group relative rounded-2xl bg-surface p-3 transition-colors focus-within:bg-surface-2 hover:bg-surface-2">
      {href ? (
        <Link href={href} className="block text-left">
          {body}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label={label}
          className="block w-full text-left"
        >
          {body}
        </button>
      )}
      {/* Same box as the image, so the play chip sits on its corner */}
      <div className="pointer-events-none absolute inset-x-3 top-3 aspect-square">
        {href ? (
          <button
            type="button"
            onClick={onPlay}
            aria-label={label}
            className={cn(
              "pointer-events-auto absolute bottom-2 right-2",
              PLAY_CHIP,
            )}
          >
            {icon}
          </button>
        ) : (
          <span
            aria-hidden
            className={cn("absolute bottom-2 right-2", PLAY_CHIP)}
          >
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}
