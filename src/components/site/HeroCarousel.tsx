"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductVisual } from "@/components/mockups/ProductVisual";
import type { ResolvedSlide } from "@/lib/data";

type Props = { slides: ResolvedSlide[]; autoplaySeconds: number; tagline: string };

export function HeroCarousel({ slides, autoplaySeconds, tagline }: Props) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = slides.length;
  const running = count > 1 && !paused && !userPaused && !reduce;

  const go = useCallback(
    (next: number, dir: number) => {
      if (!count) return;
      setDirection(dir);
      setIndex(((next % count) + count) % count);
      setProgressKey((k) => k + 1);
    },
    [count],
  );
  const next = useCallback(() => go(index + 1, 1), [go, index]);
  const prev = useCallback(() => go(index - 1, -1), [go, index]);

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(next, autoplaySeconds * 1000);
    return () => window.clearTimeout(t);
  }, [running, next, autoplaySeconds, progressKey]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!count) return null;
  const slide = slides[index]!;
  const product = slide.product;

  const variants = {
    enter: (dir: number) => ({ opacity: 0, x: reduce ? 0 : dir * 40 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: reduce ? 0 : dir * -40 }),
  };

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label="Approx Technology products"
      className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0]!.clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        touchX.current = null;
      }}
    >
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full bg-brand-200/40 blur-[120px]" />
        <div className="absolute left-[-10%] top-40 h-[420px] w-[420px] rounded-full bg-lime-200/30 blur-[120px]" />
      </div>

      <div className="container-x">
        <div className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8">
          {/* Text */}
          <div className="relative min-h-[380px] sm:min-h-[340px] lg:min-h-[440px]">
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-brand-500" /> {tagline}
            </p>
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={slide.id}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}: ${slide.title}`}
              >
                {product?.statusLabel && (
                  <p className="mt-6 text-sm font-semibold text-brand-700">{product.statusLabel}</p>
                )}
                <h1 className="heading-xl mt-3 text-[2.75rem] text-ink-900 sm:text-6xl lg:text-[4.25rem]">
                  <span className="text-gradient">{slide.title}</span>
                </h1>
                {slide.subtitle && (
                  <p className="mt-3 font-display text-xl font-semibold text-ink-800 sm:text-2xl">{slide.subtitle}</p>
                )}
                {slide.description && (
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg">{slide.description}</p>
                )}
                {slide.features.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {slide.features.map((f) => (
                      <li key={f} className="rounded-full border border-ink-200 bg-white/80 px-3 py-1 text-xs font-medium text-ink-600">
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  {slide.ctaText && slide.ctaUrl && (
                    <a href={slide.ctaUrl} className="btn btn-primary">
                      {slide.ctaText} <ArrowRight className="h-4 w-4" />
                    </a>
                  )}
                  {slide.secondaryCtaText && slide.secondaryCtaUrl && (
                    <a href={slide.secondaryCtaUrl} className="btn btn-secondary">
                      {slide.secondaryCtaText}
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Visual */}
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-[8%] -z-10 rounded-[40%] bg-gradient-to-br from-brand-200/50 to-lime-100/40 blur-3xl" />
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.96, y: reduce ? 0 : 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.98, y: reduce ? 0 : -10 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {slide.video ? (
                  <div className="overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-lift">
                    <video
                      className="aspect-video w-full object-cover"
                      src={slide.video}
                      poster={slide.image || undefined}
                      muted
                      playsInline
                      autoPlay={!reduce}
                      loop
                      preload="metadata"
                      aria-label={`${slide.title} video`}
                    />
                  </div>
                ) : (
                  <ProductVisual
                    visual={slide.resolvedVisual}
                    image={slide.image || product?.image}
                    name={slide.title}
                    tagline={slide.subtitle}
                    features={slide.features}
                    priority={index === 0}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Controls */}
        {count > 1 && (
          <div className="mt-10 flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between lg:mt-12">
            <div role="tablist" aria-label="Choose product" className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  role="tab"
                  type="button"
                  aria-selected={i === index}
                  aria-label={`Show ${s.title}`}
                  onClick={() => go(i, i > index ? 1 : -1)}
                  className={`group relative overflow-hidden rounded-2xl border px-3 py-2.5 text-left transition sm:min-w-[150px] sm:px-4 ${
                    i === index ? "border-brand-300 bg-white shadow-soft" : "border-ink-200 bg-white/60 hover:border-ink-300"
                  }`}
                >
                  <span className={`block truncate text-[13px] font-semibold ${i === index ? "text-ink-900" : "text-ink-500"}`}>{s.title}</span>
                  <span className="mt-0.5 hidden truncate text-[11px] text-ink-400 sm:block">{s.subtitle}</span>
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-ink-100">
                    {i === index && (
                      <span
                        key={progressKey}
                        className="block h-full origin-left bg-gradient-to-r from-brand-600 to-lime-accent"
                        style={{
                          animation: running ? `hero-progress ${autoplaySeconds}s linear forwards` : "none",
                          transform: running ? undefined : "scaleX(1)",
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => setUserPaused((v) => !v)} className="grid h-11 w-11 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition hover:border-brand-300 hover:text-brand-700" aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}>
                {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button type="button" onClick={prev} className="grid h-11 w-11 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition hover:border-brand-300 hover:text-brand-700" aria-label="Previous product">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={next} className="grid h-11 w-11 place-items-center rounded-full bg-ink-900 text-white transition hover:bg-brand-700" aria-label="Next product">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
