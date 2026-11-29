import { BrowseTile } from "@/components/browse/browse-tile";
import {
  CollectionCard,
  PodcastCard,
  TrackCard,
} from "@/components/music/cards";
import { Shelf } from "@/components/music/shelf";
import { PageHeader } from "@/components/ui/page-header";
import { popularPodcasts, trendingTracks } from "@/data/catalog";
import { COLLECTIONS } from "@/data/playlists";
import { GENRES, MOODS } from "@/data/recommendations";

const TRENDING = trendingTracks(10);
const PODCASTS_TOP = popularPodcasts(3);

export default function DiscoverPage() {
  return (
    <>
      <PageHeader
        title="Discover"
        description="Featured collections, genres, moods and what everyone is playing."
      />

      <Shelf title="Featured collections">
        {COLLECTIONS.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </Shelf>

      <section aria-label="Browse by genre" className="mb-10">
        <h2 className="mb-4 text-xl font-bold tracking-tight md:text-2xl">
          Browse by genre
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {GENRES.map((genre) => (
            <BrowseTile
              key={genre}
              title={genre}
              href={`/search?q=${encodeURIComponent(genre)}`}
            />
          ))}
        </div>
      </section>

      <section aria-label="Browse by mood" className="mb-10">
        <h2 className="mb-4 text-xl font-bold tracking-tight md:text-2xl">
          Browse by mood
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {MOODS.map((mood) => (
            <BrowseTile
              key={mood.id}
              title={mood.label}
              href={`/collections/${mood.collectionId}`}
            />
          ))}
        </div>
      </section>

      <Shelf title="Trending music">
        {TRENDING.map((t, i) => (
          <TrackCard key={t.id} track={t} context={TRENDING} index={i} />
        ))}
      </Shelf>

      <Shelf title="Popular podcasts">
        {PODCASTS_TOP.map((p) => (
          <PodcastCard key={p.id} podcast={p} />
        ))}
      </Shelf>
    </>
  );
}
