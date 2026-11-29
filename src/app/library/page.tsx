"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  Heart,
  LayoutGrid,
  Library as LibraryIcon,
  List,
  Search,
  SearchX,
} from "lucide-react";
import {
  LibraryCard,
  LibraryRow,
  type LibraryItem,
  type LibraryKind,
} from "@/components/library/library-parts";
import { TrackCard } from "@/components/music/cards";
import { Shelf } from "@/components/music/shelf";
import { TrackList } from "@/components/music/track-list";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getAlbumById, getArtistById, getPodcastById } from "@/data/catalog";
import { getTrackById } from "@/data/tracks";
import { useCreatePlaylist } from "@/hooks/use-create-playlist";
import { recentTracks } from "@/lib/recommendations";
import { matchesQuery } from "@/lib/search";
import { cn } from "@/lib/utils/cn";
import { useHydrationStore } from "@/store/hydration-store";
import { useLibraryStore } from "@/store/library-store";
import { usePlaylistStore } from "@/store/playlist-store";
import { useUiStore, type LibrarySort } from "@/store/ui-store";
import type { Track } from "@/types/music";
import Link from "next/link";

type Tab = "all" | "playlists" | "artists" | "albums" | "podcasts" | "liked";

const TABS: ReadonlyArray<{ id: Tab; label: string }> = [
  { id: "all", label: "All" },
  { id: "playlists", label: "Playlists" },
  { id: "artists", label: "Artists" },
  { id: "albums", label: "Albums" },
  { id: "podcasts", label: "Podcasts" },
  { id: "liked", label: "Liked Songs" },
];

const TAB_KIND: Record<Exclude<Tab, "all" | "liked">, LibraryKind> = {
  playlists: "playlist",
  artists: "artist",
  albums: "album",
  podcasts: "podcast",
};

const GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

const songs = (n: number): string => `${n} ${n === 1 ? "song" : "songs"}`;

export default function LibraryPage() {
  const hydrated = useHydrationStore((s) => s.hydrated);
  const playlists = usePlaylistStore((s) => s.playlists);
  const liked = useLibraryStore((s) => s.liked);
  const followedArtists = useLibraryStore((s) => s.artists);
  const savedAlbums = useLibraryStore((s) => s.albums);
  const followedPodcasts = useLibraryStore((s) => s.podcasts);
  const history = useLibraryStore((s) => s.history);
  const view = useUiStore((s) => s.libraryView);
  const sort = useUiStore((s) => s.librarySort);
  const setView = useUiStore((s) => s.setLibraryView);
  const setSort = useUiStore((s) => s.setLibrarySort);
  const createPlaylist = useCreatePlaylist();

  const [tab, setTab] = useState<Tab>("all");
  const [filter, setFilter] = useState("");
  const deferredFilter = useDeferredValue(filter);

  const items = useMemo<LibraryItem[]>(() => {
    const out: LibraryItem[] = [];
    if (liked.length > 0) {
      out.push({
        key: "liked",
        kind: "liked",
        title: "Liked Songs",
        subtitle: `Playlist · ${songs(liked.length)}`,
        href: "/liked",
        addedAt: Number.MAX_SAFE_INTEGER, // pinned first when sorting by recent
        imageUrl: null,
      });
    }
    for (const p of playlists) {
      out.push({
        key: `pl:${p.id}`,
        kind: "playlist",
        title: p.name,
        subtitle: `Playlist · ${songs(p.trackIds.length)}`,
        href: `/playlists/${p.id}`,
        addedAt: p.createdAt,
        imageUrl: null,
        playlist: p,
      });
    }
    for (const e of followedArtists) {
      const a = getArtistById(e.id);
      if (!a) continue;
      out.push({
        key: `ar:${a.id}`,
        kind: "artist",
        title: a.name,
        subtitle: "Artist",
        href: `/artists/${a.id}`,
        addedAt: e.addedAt,
        imageUrl: a.imageUrl,
      });
    }
    for (const e of savedAlbums) {
      const a = getAlbumById(e.id);
      if (!a) continue;
      const artist = getArtistById(a.artistId);
      out.push({
        key: `al:${a.id}`,
        kind: "album",
        title: a.title,
        subtitle: `${a.kind === "single" ? "Single" : "Album"} · ${artist?.name ?? "Unknown artist"}`,
        href: `/albums/${a.id}`,
        addedAt: e.addedAt,
        imageUrl: a.coverUrl,
      });
    }
    for (const e of followedPodcasts) {
      const p = getPodcastById(e.id);
      if (!p) continue;
      out.push({
        key: `po:${p.id}`,
        kind: "podcast",
        title: p.title,
        subtitle: `Podcast · ${p.host}`,
        href: `/podcasts/${p.id}`,
        addedAt: e.addedAt,
        imageUrl: p.coverUrl,
      });
    }
    return out;
  }, [liked, playlists, followedArtists, savedAlbums, followedPodcasts]);

  const visible = useMemo(() => {
    const wanted = tab === "all" || tab === "liked" ? null : TAB_KIND[tab];
    const list = items.filter(
      (i) =>
        (wanted === null || i.kind === wanted) &&
        matchesQuery(`${i.title} ${i.subtitle}`, deferredFilter),
    );
    return list.sort(
      sort === "alpha"
        ? (a, b) => a.title.localeCompare(b.title, "en")
        : (a, b) => b.addedAt - a.addedAt,
    );
  }, [items, tab, deferredFilter, sort]);

  const likedTracks = useMemo<Track[]>(() => {
    const list = liked.flatMap((e) => {
      const t = getTrackById(e.id);
      return t && matchesQuery(`${t.title} ${t.artistName}`, deferredFilter)
        ? [t]
        : [];
    });
    return sort === "alpha"
      ? list.sort((a, b) => a.title.localeCompare(b.title, "en"))
      : list;
  }, [liked, deferredFilter, sort]);

  const recent = useMemo(() => recentTracks(history, 8), [history]);

  const renderContent = () => {
    if (!hydrated) {
      return (
        <div className={GRID}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="rounded-2xl bg-surface p-3">
              <Skeleton className="aspect-square w-full rounded-xl" />
              <Skeleton className="mt-3 h-4 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/2" />
            </div>
          ))}
        </div>
      );
    }

    if (tab === "liked") {
      if (liked.length === 0) {
        return (
          <EmptyState
            icon={Heart}
            title="No liked songs yet"
            description="Tap the heart on any track and it will show up here."
          />
        );
      }
      if (likedTracks.length === 0) {
        return (
          <EmptyState
            icon={SearchX}
            title="No matches"
            description="No liked songs match that search."
          />
        );
      }
      return <TrackList tracks={likedTracks} />;
    }

    if (visible.length === 0) {
      if (items.length === 0) {
        return (
          <EmptyState
            icon={LibraryIcon}
            title="Your library is empty"
            description="Follow artists, save albums, like songs or create a playlist, and they will gather here."
          >
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                href="/discover"
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white"
              >
                Discover music
              </Link>
              <button
                type="button"
                onClick={createPlaylist}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-surface-2"
              >
                Create a playlist
              </button>
            </div>
          </EmptyState>
        );
      }
      return (
        <EmptyState
          icon={SearchX}
          title="Nothing here"
          description={
            filter
              ? "Nothing in your library matches that search."
              : "You haven’t saved anything in this category yet."
          }
        />
      );
    }

    return view === "grid" ? (
      <ul className={GRID}>
        {visible.map((item) => (
          <li key={item.key}>
            <LibraryCard item={item} />
          </li>
        ))}
      </ul>
    ) : (
      <ul className="flex flex-col">
        {visible.map((item) => (
          <li key={item.key}>
            <LibraryRow item={item} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <PageHeader
        title="Your Library"
        description="Everything you’ve saved in one place."
      />

      <div
        role="group"
        aria-label="Filter by category"
        className="mb-4 flex gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((t) => (
          <Chip key={t.id} pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </Chip>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-56">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search your library"
            aria-label="Search your library"
            autoComplete="off"
            className="w-full rounded-full border border-border bg-surface py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-accent"
          />
        </div>

        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => setSort(e.target.value as LibrarySort)}
          className="rounded-full border border-border bg-surface px-4 py-2.5 text-sm text-fg outline-none transition-colors focus:border-accent"
        >
          <option value="recent">Recently added</option>
          <option value="alpha">Alphabetical</option>
        </select>

        {tab !== "liked" ? (
          <div
            role="group"
            aria-label="Layout"
            className="flex rounded-full border border-border p-1"
          >
            <IconButton
              label="Grid view"
              active={view === "grid"}
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={cn("size-8", view === "grid" && "bg-surface-2")}
            >
              <LayoutGrid className="size-4" aria-hidden />
            </IconButton>
            <IconButton
              label="List view"
              active={view === "list"}
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={cn("size-8", view === "list" && "bg-surface-2")}
            >
              <List className="size-4" aria-hidden />
            </IconButton>
          </div>
        ) : null}
      </div>

      {tab === "all" && !deferredFilter.trim() ? (
        <Shelf
          title="Recently played"
          loading={!hydrated}
          emptyText="Play something and it will show up here."
        >
          {recent.map((t, i) => (
            <TrackCard key={t.id} track={t} context={recent} index={i} />
          ))}
        </Shelf>
      ) : null}

      {renderContent()}
    </>
  );
}
