"use client";

import { safeAssetHref } from "@/lib/urls";
import { playTrack } from "./Shell";

export function PlayButton({
  id,
  title,
  src,
  cover,
  artist,
}: {
  id: number;
  title: string;
  src: string;
  cover: string;
  artist: string;
}) {
  return (
    <button
      type="button"
      className="play-btn"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const media = safeAssetHref(src);
        if (!media) return;
        playTrack({ id, title, src: media, cover, artist });
        fetch("/api/play", {
          method: "POST",
          headers: { "content-type": "application/json", "x-requested-with": "fetch" },
          body: JSON.stringify({ id }),
        }).catch(() => undefined);
      }}
    >
      ▶
    </button>
  );
}
