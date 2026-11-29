import Link from "next/link";
import { Heart } from "lucide-react";
import { PlaylistCover } from "@/components/playlists/playlist-cover";
import { Artwork } from "@/components/ui/artwork";
import { cn } from "@/lib/utils/cn";
import type { Playlist } from "@/types/playlist";

export type LibraryKind = "playlist" | "artist" | "album" | "podcast" | "liked";

export interface LibraryItem {
  key: string;
  kind: LibraryKind;
  title: string;
  subtitle: string;
  href: string;
  addedAt: number;
  imageUrl: string | null;
  playlist?: Playlist;
}

function LibraryCover({
  item,
  className,
}: {
  item: LibraryItem;
  className?: string;
}) {
  const cls = cn(
    className,
    item.kind === "artist" ? "rounded-full" : "rounded-xl",
  );

  if (item.kind === "liked") {
    return (
      <div
        aria-hidden
        className={cn(
          "grid place-items-center bg-gradient-to-br from-accent to-surface-2",
          cls,
        )}
      >
        <Heart className="size-1/2 fill-white text-white" />
      </div>
    );
  }
  if (item.playlist)
    return <PlaylistCover playlist={item.playlist} className={cls} />;
  if (item.imageUrl)
    return <Artwork src={item.imageUrl} alt="" className={cls} />;
  return <div aria-hidden className={cn("bg-surface-2", cls)} />;
}

export function LibraryCard({ item }: { item: LibraryItem }) {
  return (
    <Link
      href={item.href}
      className="block rounded-2xl bg-surface p-3 transition-colors hover:bg-surface-2"
    >
      <LibraryCover item={item} className="aspect-square w-full shadow-lg" />
      <p className="mt-3 truncate font-semibold">{item.title}</p>
      <p className="truncate text-sm text-muted">{item.subtitle}</p>
    </Link>
  );
}

export function LibraryRow({ item }: { item: LibraryItem }) {
  return (
    <Link
      href={item.href}
      className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2"
    >
      <LibraryCover item={item} className="size-12 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{item.title}</span>
        <span className="block truncate text-sm text-muted">
          {item.subtitle}
        </span>
      </span>
    </Link>
  );
}
