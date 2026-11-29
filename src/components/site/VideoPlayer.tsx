"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { parseVideoUrl } from "@/lib/utils";

/**
 * Responsive, lazy video player. Supports MP4/WebM files, YouTube and Vimeo.
 * Nothing heavy loads until the visitor presses play (or, for `autoplay`,
 * until the video scrolls into view — muted, as browsers require).
 */
export function VideoPlayer({
  url,
  poster,
  title,
  autoplay = false,
  className = "",
}: {
  url: string;
  poster?: string;
  title: string;
  autoplay?: boolean;
  className?: string;
}) {
  const source = parseVideoUrl(url);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Muted autoplay for file videos when visible; pause when scrolled away.
  useEffect(() => {
    if (!autoplay || source.kind !== "file") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const v = videoRef.current;
        if (entry?.isIntersecting) {
          setPlaying(true);
          v?.play().catch(() => undefined);
        } else v?.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay, source.kind]);

  const thumb = poster || (source.kind === "youtube" ? `https://i.ytimg.com/vi/${source.id}/hqdefault.jpg` : "");

  return (
    <div ref={wrapRef} className={`relative aspect-video w-full overflow-hidden rounded-3xl bg-ink-900 ${className}`}>
      {source.kind === "none" || error ? (
        <div className="grid h-full place-items-center bg-gradient-to-br from-brand-50 to-white p-6 text-center">
          <div>
            <p className="font-display text-lg font-bold text-ink-900">{title}</p>
            <p className="mt-1 text-sm text-ink-500">Video coming soon.</p>
          </div>
        </div>
      ) : playing && source.kind !== "file" ? (
        <iframe
          src={source.embed}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : source.kind === "file" && playing ? (
        <video
          ref={videoRef}
          src={source.src}
          poster={thumb || undefined}
          className="absolute inset-0 h-full w-full object-cover"
          controls
          playsInline
          autoPlay
          muted={autoplay}
          loop={autoplay}
          preload="metadata"
          onError={() => setError(true)}
          aria-label={title}
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full"
          aria-label={`Play video: ${title}`}
        >
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
          ) : (
            <span className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500" />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-ink-950/10 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-brand-700 shadow-2xl transition duration-300 group-hover:scale-110">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.2s]" />
            <Play className="relative ml-1 h-8 w-8 fill-current" />
          </span>
          <span className="absolute bottom-5 left-5 right-5 text-left font-display text-lg font-semibold text-white drop-shadow sm:text-xl">
            {title}
          </span>
        </button>
      )}
    </div>
  );
}
