"use client";

import { PodcastCard } from "@/components/music/cards";
import { PageHeader } from "@/components/ui/page-header";
import { PODCASTS } from "@/data/podcasts";

export default function PodcastsPage() {
  return (
    <>
      <PageHeader title="Podcasts" description="Shows and episodes." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {PODCASTS.map((p) => (
          <PodcastCard key={p.id} podcast={p} />
        ))}
      </div>
    </>
  );
}
