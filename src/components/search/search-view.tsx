"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import {
  Clock,
  Search as SearchIcon,
  SearchX,
  TrendingUp,
  X,
} from "lucide-react";
import {
  AlbumCard,
  ArtistCard,
  CollectionCard,
  PodcastCard,
} from "@/components/music/cards";
import { EpisodeRow } from "@/components/music/episode-row";
import { Shelf } from "@/components/music/shelf";
import { TrackRow } from "@/components/music/track-row";
import { PlaylistCard } from "@/components/playlists/playlist-card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { TRENDING_SEARCHES } from "@/data/recommendations";
import { search, suggest, type SearchResults } from "@/lib/search";
import { usePlaylistStore } from "@/store/playlist-store";
import { useSearchStore } from "@/store/search-store";

type Category =
  | "all"
  | "tracks"
  | "artists"
  | "albums"
  | "playlists"
  | "podcasts";

const CATEGORIES: ReadonlyArray<{ id: Category; label: string }> = [
  { id: "all", label: "All" },
  { id: "tracks", label: "Tracks" },
  { id: "artists", label: "Artists" },
  { id: "albums", label: "Albums" },
  { id: "playlists", label: "Playlists" },
  { id: "podcasts", label: "Podcasts" },
];

const GRID =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
const H2 = "mb-3 text-xl font-bold tracking-tight md:text-2xl";

/** Shelf in the "All" view, full grid when a single category is selected. */
function CardSection({
  title,
  asShelf,
  children,
}: {
  title: string;
  asShelf: boolean;
  children: ReactNode;
}) {
  if (asShelf) return <Shelf title={title}>{children}</Shelf>;
  return (
    <section aria-label={title} className="mb-10">
      <h2 className={H2}>{title}</h2>
      <div className={GRID}>{children}</div>
    </section>
  );
}

interface ResultsProps {
  results: SearchResults;
  category: Category;
  onSelectCategory: (c: Category) => void;
}

function Results({ results, category, onSelectCategory }: ResultsProps) {
  const showAll = category === "all";
  const show = (c: Exclude<Category, "all">): boolean =>
    showAll || category === c;
  const trackRows = showAll ? results.tracks.slice(0, 5) : results.tracks;
  const episodeRows = showAll ? results.episodes.slice(0, 3) : results.episodes;

  return (
    <>
      {show("tracks") && results.tracks.length > 0 ? (
        <section aria-label="Tracks" className="mb-10">
          <h2 className={H2}>Tracks</h2>
          <ol className="flex flex-col">
            {trackRows.map((t, i) => (
              <li key={t.id}>
                <TrackRow
                  track={t}
                  index={i}
                  context={results.tracks}
                  draggable
                />
              </li>
            ))}
          </ol>
          {showAll && results.tracks.length > 5 ? (
            <button
              type="button"
              onClick={() => onSelectCategory("tracks")}
              className="mt-2 rounded-full px-4 py-2 text-sm font-semibold text-muted transition-colors hover:text-fg"
            >
              Show all {results.tracks.length} tracks
            </button>
          ) : null}
        </section>
      ) : null}

      {show("artists") && results.artists.length > 0 ? (
        <CardSection title="Artists" asShelf={showAll}>
          {results.artists.map((a) => (
            <ArtistCard key={a.id} artist={a} />
          ))}
        </CardSection>
      ) : null}

      {show("albums") && results.albums.length > 0 ? (
        <CardSection title="Albums" asShelf={showAll}>
          {results.albums.map((a) => (
            <AlbumCard key={a.id} album={a} />
          ))}
        </CardSection>
      ) : null}

      {show("playlists") && results.playlists.length > 0 ? (
        <CardSection title="Playlists" asShelf={showAll}>
          {results.playlists.map((hit) =>
            hit.kind === "user" ? (
              <PlaylistCard
                key={`u:${hit.playlist.id}`}
                playlist={hit.playlist}
              />
            ) : (
              <CollectionCard
                key={`c:${hit.collection.id}`}
                collection={hit.collection}
              />
            ),
          )}
        </CardSection>
      ) : null}

      {show("podcasts") && results.podcasts.length > 0 ? (
        <CardSection title="Podcasts" asShelf={showAll}>
          {results.podcasts.map((p) => (
            <PodcastCard key={p.id} podcast={p} />
          ))}
        </CardSection>
      ) : null}

      {show("podcasts") && results.episodes.length > 0 ? (
        <section aria-label="Episodes" className="mb-10">
          <h2 className={H2}>Episodes</h2>
          <ul className="flex flex-col">
            {episodeRows.map((e, i) => (
              <li key={e.id}>
                <EpisodeRow episode={e} context={results.episodes} index={i} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export function SearchView() {
  // Discover links here with ?q=Genre. Typing never writes back to the URL.
  const urlQuery = useSearchParams().get("q") ?? "";
  const [draft, setDraft] = useState({ source: urlQuery, text: urlQuery });
  if (draft.source !== urlQuery) setDraft({ source: urlQuery, text: urlQuery });
  const query = draft.text;
  const setQuery = (text: string): void => setDraft({ source: urlQuery, text });

  const [category, setCategory] = useState<Category>("all");
  const userPlaylists = usePlaylistStore((s) => s.playlists);
  const recent = useSearchStore((s) => s.recent);
  const addRecent = useSearchStore((s) => s.addRecent);
  const removeRecent = useSearchStore((s) => s.removeRecent);
  const clearRecent = useSearchStore((s) => s.clearRecent);

  const deferred = useDeferredValue(query);
  const results = useMemo(
    () => search(deferred, userPlaylists),
    [deferred, userPlaylists],
  );
  const suggestions = useMemo(() => suggest(deferred), [deferred]);

  const hasQuery = query.trim().length > 0;
  const counts: Record<Category, number> = {
    all: results.total,
    tracks: results.tracks.length,
    artists: results.artists.length,
    albums: results.albums.length,
    playlists: results.playlists.length,
    podcasts: results.podcasts.length + results.episodes.length,
  };
  // If the chosen category has nothing for this query, fall back to showing everything
  const activeCategory: Category =
    category !== "all" && counts[category] === 0 ? "all" : category;

  const pick = (term: string): void => {
    setQuery(term);
    addRecent(term);
    setCategory("all");
  };

  const trending = (
    <ul className="flex flex-wrap gap-2">
      {TRENDING_SEARCHES.map((term) => (
        <li key={term}>
          <Chip icon={TrendingUp} onClick={() => pick(term)}>
            {term}
          </Chip>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader title="Search" />

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          addRecent(query);
        }}
        className="relative mb-4 max-w-2xl"
      >
        <SearchIcon
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Songs, artists, albums, playlists, podcasts"
          aria-label="Search"
          autoComplete="off"
          className="w-full rounded-full border border-border bg-surface py-3.5 pl-12 pr-12 outline-none transition-colors focus:border-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:text-fg"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </form>

      {!hasQuery ? (
        <>
          {recent.length > 0 ? (
            <section aria-label="Recent searches" className="mb-8">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-tight">
                  Recent searches
                </h2>
                <button
                  type="button"
                  onClick={clearRecent}
                  className="rounded-full px-3 py-1 text-sm font-semibold text-muted transition-colors hover:text-fg"
                >
                  Clear all
                </button>
              </div>
              <ul className="flex flex-wrap gap-2">
                {recent.map((term) => (
                  <li
                    key={term}
                    className="flex items-center rounded-full border border-border bg-surface"
                  >
                    <button
                      type="button"
                      onClick={() => pick(term)}
                      className="flex items-center gap-2 py-2 pl-4 pr-2 text-sm font-medium"
                    >
                      <Clock className="size-4 text-muted" aria-hidden />
                      {term}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRecent(term)}
                      aria-label={`Remove ${term} from recent searches`}
                      className="mr-1 grid size-8 place-items-center rounded-full text-muted transition-colors hover:text-fg"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-label="Trending searches">
            <h2 className="mb-3 text-lg font-bold tracking-tight">
              Trending searches
            </h2>
            {trending}
          </section>
        </>
      ) : (
        <>
          {suggestions.length > 0 ? (
            <div
              role="group"
              aria-label="Suggestions"
              className="mb-4 flex flex-wrap items-center gap-2"
            >
              <span className="text-sm text-muted">Try</span>
              {suggestions.map((s) => (
                <Chip key={s} onClick={() => pick(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          ) : null}

          {results.total === 0 ? (
            <EmptyState
              icon={SearchX}
              title={`No results for “${query.trim()}”`}
              description="Check the spelling, or try something broader like an artist or genre."
            >
              {trending}
            </EmptyState>
          ) : (
            <>
              <div
                role="group"
                aria-label="Filter results"
                className="mb-6 flex gap-2 overflow-x-auto pb-1"
              >
                {CATEGORIES.map((c) => (
                  <Chip
                    key={c.id}
                    pressed={activeCategory === c.id}
                    disabled={c.id !== "all" && counts[c.id] === 0}
                    onClick={() => setCategory(c.id)}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
              <Results
                results={results}
                category={activeCategory}
                onSelectCategory={setCategory}
              />
            </>
          )}
        </>
      )}
    </>
  );
}
