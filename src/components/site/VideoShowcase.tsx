"use client";

import { Film } from "lucide-react";
import { useState } from "react";
import type { Video } from "@/lib/content/schemas";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoPlayer } from "./VideoPlayer";

export function VideoShowcase({ videos }: { videos: Video[] }) {
  const [current, setCurrent] = useState(0);
  if (!videos.length) return null;
  const video = videos[Math.min(current, videos.length - 1)]!;

  return (
    <section id="videos" aria-labelledby="videos-title" className="relative py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-1/3 -z-10 h-2/3 bg-gradient-to-b from-transparent via-brand-50/70 to-transparent" />
      <div className="container-x">
        <SectionHeading
          id="videos-title"
          eyebrow="See It In Action"
          title="Watch our products at work"
          subtitle="A closer look at the interfaces and experiences we build."
        />
        <div className={`mt-12 grid gap-6 ${videos.length > 1 ? "lg:grid-cols-[1fr_320px]" : "mx-auto max-w-5xl"}`}>
          <Reveal>
            <div className="rounded-[2rem] border border-ink-200 bg-white p-2 shadow-lift sm:p-3">
              <VideoPlayer key={video.id} url={video.url} poster={video.poster} title={video.title} autoplay={video.autoplay} />
            </div>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-3 px-2">
              <div>
                <p className="font-display text-lg font-bold text-ink-900">{video.title}</p>
                {video.description && <p className="mt-1 max-w-2xl text-sm text-ink-500">{video.description}</p>}
              </div>
              {video.isPlaceholder && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  Placeholder video
                </span>
              )}
            </div>
          </Reveal>
          {videos.length > 1 && (
            <ul className="no-scrollbar flex gap-3 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="More videos">
              {videos.map((v, i) => (
                <li key={v.id} className="min-w-[240px] lg:min-w-0">
                  <button
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-pressed={i === current}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      i === current ? "border-brand-300 bg-white shadow-soft" : "border-ink-200 bg-white/70 hover:border-ink-300"
                    }`}
                  >
                    <span className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 text-brand-700">
                      {v.poster ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={v.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <Film className="h-5 w-5" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink-900">{v.title}</span>
                      {v.description && <span className="block truncate text-xs text-ink-500">{v.description}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
