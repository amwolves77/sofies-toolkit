import React, { useState } from "react";
import { Icon } from "./ui";

/** Click-to-load YouTube embed. Nothing loads from YouTube until the play button is pressed. No autoplay on page load. */
export default function Video({ youtubeId, title, channel }: { youtubeId: string; title: string; channel: string }) {
  const [on, setOn] = useState(false);
  if (on) return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
      <iframe className="h-full w-full" src={"https://www.youtube-nocookie.com/embed/" + youtubeId + "?rel=0&modestbranding=1"} title={title} allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    </div>
  );
  return (
    <button onClick={() => setOn(true)} className="group relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lilac-600 via-lilac-500 to-rose-400 p-4 text-center text-white" aria-label={"Load and play video: " + title}>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-lilac-700 shadow-lg transition group-hover:scale-110"><Icon name="Play" className="h-6 w-6 fill-current" /></span>
      <span className="mt-3 line-clamp-2 text-sm font-semibold">{title}</span>
      <span className="text-xs opacity-80">{channel} on YouTube</span>
      <span className="absolute bottom-2 left-0 right-0 text-[11px] opacity-80">Tap to load. YouTube's own privacy rules apply once it loads.</span>
    </button>
  );
}
