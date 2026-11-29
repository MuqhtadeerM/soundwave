"use client";

import { Heart } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils/cn";
import { useLibraryStore } from "@/store/library-store";
import { toast } from "@/store/toast-store";
import type { Track } from "@/types/music";

export function LikeButton({
  track,
  className,
}: {
  track: Track;
  className?: string;
}) {
  const liked = useLibraryStore((s) => s.liked.some((e) => e.id === track.id));
  const toggleLike = useLibraryStore((s) => s.toggleLike);

  return (
    <IconButton
      label={
        liked
          ? `Remove ${track.title} from Liked Songs`
          : `Save ${track.title} to Liked Songs`
      }
      aria-pressed={liked}
      active={liked}
      onClick={() =>
        toast(
          toggleLike(track.id)
            ? "Added to Liked Songs"
            : "Removed from Liked Songs",
        )
      }
      className={cn("size-9", className)}
    >
      <Heart className={cn("size-5", liked && "fill-current")} aria-hidden />
    </IconButton>
  );
}
