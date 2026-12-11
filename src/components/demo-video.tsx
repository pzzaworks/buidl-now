"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Click-to-play YouTube facade. Until the visitor presses play only the poster
// renders, served through the Next image optimizer from our own origin, so the
// page makes no request to YouTube and sets no cookie. Pressing play swaps in
// the privacy-enhanced (youtube-nocookie.com) player. The poster host and path
// are allowed in `images.remotePatterns` (next.config.ts).

interface DemoVideoProps {
  videoId: string;
  /** Accessible name of the player iframe. */
  title: string;
  /** Accessible name of the play button. */
  playLabel: string;
  /** Visible duration shown on the poster, e.g. "0:44". */
  duration: string;
}

export function DemoVideo({ videoId, title, playLabel, duration }: DemoVideoProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // The play button unmounts on click; hand keyboard focus to the player so
  // it is not dropped back to the top of the document.
  useEffect(() => {
    if (isPlaying) {
      iframeRef.current?.focus();
    }
  }, [isPlaying]);

  return (
    <div className="relative aspect-video w-full overflow-hidden border border-brand-ink bg-brand-ink">
      {isPlaying ? (
        <iframe
          ref={iframeRef}
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&controls=0&loop=1&playlist=${encodeURIComponent(videoId)}&iv_load_policy=3&disablekb=1&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-none"
          aria-label={playLabel}
          onClick={() => setIsPlaying(true)}
        >
          <Image
            src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
            alt=""
            fill
            sizes="(min-width: 1024px) min(1400px, calc(100vw - 520px)), 100vw"
            className="object-cover"
          />
          {/* Focus ring as an overlay: the button's own outline would paint
              under the absolutely positioned poster and stay hidden. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border-4 border-transparent group-focus-visible:border-brand-ink"
          />
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-brand-ink bg-brand-ink text-brand-yellow transition-colors duration-300 group-hover:bg-brand-yellow group-hover:text-brand-ink group-focus-visible:bg-brand-yellow group-focus-visible:text-brand-ink motion-reduce:transition-none sm:h-20 sm:w-20"
          >
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor">
              <path d="M7 4.5v15L19.5 12z" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 border border-brand-ink bg-brand-yellow px-2 py-1 text-[12px] font-medium uppercase tracking-[0.22em] text-brand-ink"
            style={{ fontFamily: 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace' }}
          >
            {duration}
          </span>
        </button>
      )}
    </div>
  );
}
