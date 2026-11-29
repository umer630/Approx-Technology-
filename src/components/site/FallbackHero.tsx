import { ArrowRight } from "lucide-react";

/** Shown when the hero carousel is disabled or has no active slides. */
export function FallbackHero({ tagline, description }: { tagline: string; description: string }) {
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-36 sm:pt-44">
      <div aria-hidden="true" className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div aria-hidden="true" className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-200/40 blur-[120px]" />
      <div className="container-x text-center">
        {tagline && <p className="eyebrow">{tagline}</p>}
        <h1 className="heading-xl mx-auto mt-6 max-w-4xl text-5xl text-ink-900 sm:text-6xl lg:text-7xl">
          Technology built around <span className="text-gradient">your requirements</span>
        </h1>
        {description && <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-500">{description}</p>}
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#builder" className="btn btn-primary">
            Build Your Package <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#products" className="btn btn-secondary">Explore Products</a>
        </div>
      </div>
    </section>
  );
}
