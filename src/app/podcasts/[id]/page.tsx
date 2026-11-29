"use client";

import { useParams } from "next/navigation";
import { EpisodeRow } from "@/components/music/episode-row";
import { Artwork } from "@/components/ui/artwork";
import { DetailHeader } from "@/components/ui/detail-header";
import { NotFoundState } from "@/components/ui/not-found-state";
import { PlayActions } from "@/components/ui/play-actions";
import { ToggleButton } from "@/components/ui/toggle-button";
import { episodesByPodcast, getPodcastById } from "@/data/catalog";
import { useLibraryStore } from "@/store/library-store";
import { toast } from "@/store/toast-store";

export default function PodcastPage() {
  const { id } = useParams<{ id: string }>();
  const following = useLibraryStore((s) => s.podcasts.some((e) => e.id === id));
  const togglePodcast = useLibraryStore((s) => s.togglePodcast);

  const podcast = getPodcastById(id);
  if (!podcast)
    return (
      <NotFoundState
        title="Podcast not found"
        backHref="/podcasts"
        backLabel="All podcasts"
      />
    );

  const episodes = episodesByPodcast(podcast.id);

  return (
    <>
      <DetailHeader
        label="Podcast"
        title={podcast.title}
        cover={
          <Artwork
            src={podcast.coverUrl}
            alt={`${podcast.title} artwork`}
            className="size-full rounded-2xl shadow-2xl"
          />
        }
        meta={`Hosted by ${podcast.host} · ${podcast.category}`}
        actions={
          <>
            <PlayActions tracks={episodes} showShuffle={false} />
            <ToggleButton
              pressed={following}
              onClick={() =>
                toast(
                  togglePodcast(podcast.id)
                    ? `Following ${podcast.title}`
                    : `Unfollowed ${podcast.title}`,
                )
              }
              offLabel="Follow"
              onLabel="Following"
            />
          </>
        }
      />

      <p className="mb-8 max-w-2xl text-muted">{podcast.description}</p>

      <h2 className="mb-2 text-xl font-bold tracking-tight md:text-2xl">
        Episodes
      </h2>
      <ul className="flex flex-col">
        {episodes.map((e, i) => (
          <li key={e.id}>
            <EpisodeRow episode={e} context={episodes} index={i} />
          </li>
        ))}
      </ul>
    </>
  );
}
