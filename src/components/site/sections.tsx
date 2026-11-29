import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  Cloud,
  Code2,
  Database,
  HeartHandshake,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Monitor,
  Plug,
  Puzzle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TestTube,
  TrendingUp,
  Workflow,
  Globe,
} from "lucide-react";
import type { CaseStudy, Facility, Product, Solution } from "@/lib/content/schemas";
import { ProductVisual } from "@/components/mockups/ProductVisual";
import { DynamicIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

// ---------------------------------------------------------------------------
// Highlights strip — numbers are derived from live content, never invented.
// ---------------------------------------------------------------------------

export function Highlights({ stats }: { stats: { value: number; label: string }[] }) {
  const pillars = ["AI", "Software", "Automation", "Custom Technology"];
  return (
    <section aria-label="Highlights" className="relative border-y border-ink-100 bg-white/70">
      <div className="container-x grid items-center gap-8 py-10 lg:grid-cols-[1.1fr_1.9fr]">
        <Reveal>
          <p className="font-display text-lg font-semibold leading-snug text-ink-900 sm:text-xl">
            We understand your requirements and <span className="text-brand-700">build the technology around you.</span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm font-medium text-ink-500">
            {pillars.map((p, i) => (
              <li key={p} className="flex items-center gap-3">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-brand-400" />} {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal as="li" key={s.label} delay={i * 0.06} className="rounded-2xl border border-ink-100 bg-white px-4 py-4 shadow-soft">
              <p className="font-display text-3xl font-bold text-ink-900">
                <AnimatedCounter value={s.value} />
              </p>
              <p className="mt-1 text-[13px] leading-snug text-ink-500">{s.label}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Products — alternating storytelling layout
// ---------------------------------------------------------------------------

export function ProductsShowcase({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section id="products" aria-labelledby="products-title" className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          id="products-title"
          eyebrow="Our Products"
          title={
            <>
              Products built by <span className="text-gradient">Approx Technology</span>
            </>
          }
          subtitle="Our own applications show what we do for clients every day: AI that works, automation that saves time and interfaces people enjoy using."
        />

        <div className="mt-16 space-y-24 sm:mt-20 lg:space-y-32">
          {products.map((p, i) => {
            const imageLeft = i % 2 === 0;
            return (
              <article key={p.id} aria-labelledby={`product-${p.slug}`} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <Reveal x={imageLeft ? -30 : 30} y={0} className={imageLeft ? "lg:order-1" : "lg:order-2"}>
                  <div className="relative rounded-[2rem] bg-gradient-to-br from-brand-50 via-white to-ink-50 p-4 ring-1 ring-ink-100 sm:p-8">
                    <ProductVisual visual={p.visual} image={p.image} name={p.name} tagline={p.tagline} features={p.features} compact />
                  </div>
                </Reveal>
                <Reveal x={imageLeft ? 30 : -30} y={0} delay={0.08} className={imageLeft ? "lg:order-2" : "lg:order-1"}>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm font-bold text-brand-600">{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-px w-10 bg-brand-300" />
                    {p.statusLabel && (
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">{p.statusLabel}</span>
                    )}
                  </div>
                  <h3 id={`product-${p.slug}`} className="heading-lg mt-4 text-3xl text-ink-900 sm:text-4xl">
                    {p.name}
                  </h3>
                  {p.tagline && <p className="mt-2 font-display text-lg font-semibold text-brand-700">{p.tagline}</p>}
                  <p className="mt-4 leading-relaxed text-ink-500">{p.description}</p>
                  {p.features.length > 0 && (
                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[15px] text-ink-700">
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={`/products/${p.slug}`} className="btn btn-primary">
                      {p.ctaLabel || `Explore ${p.name}`} <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a href="#builder" className="btn btn-ghost">
                      Need something similar?
                    </a>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Facilities & Solutions — configurable cards
// ---------------------------------------------------------------------------

function CardGrid({ items, cols = "lg:grid-cols-4" }: { items: (Facility | Solution)[]; cols?: string }) {
  return (
    <ul className={`mt-14 grid gap-4 sm:grid-cols-2 ${cols}`}>
      {items.map((f, i) => (
        <Reveal as="li" key={f.id} delay={(i % 4) * 0.06}>
          <div className="group relative h-full overflow-hidden rounded-3xl border border-ink-200 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
            <div aria-hidden="true" className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-brand-100/0 blur-2xl transition duration-500 group-hover:bg-brand-100/80" />
            <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700 ring-1 ring-brand-200/60 transition duration-300 group-hover:from-brand-600 group-hover:to-brand-500 group-hover:text-white">
              <DynamicIcon name={f.icon} className="h-5 w-5" />
            </span>
            <h3 className="relative mt-5 font-display text-lg font-bold text-ink-900">{f.name}</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-ink-500">{f.description}</p>
            {f.features.length > 0 && (
              <ul className="relative mt-4 flex flex-wrap gap-1.5">
                {f.features.map((t) => (
                  <li key={t} className="rounded-full bg-ink-50 px-2.5 py-1 text-[11.5px] font-medium text-ink-600">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

export function FacilitiesSection({ items }: { items: Facility[] }) {
  if (!items.length) return null;
  return (
    <section id="facilities" aria-labelledby="facilities-title" className="relative bg-gradient-to-b from-ink-50/70 to-white py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          id="facilities-title"
          eyebrow="Our Facilities"
          title="Capabilities under one roof"
          subtitle="From AI research to deployment and long-term support, our teams cover every stage of building technology."
        />
        <CardGrid items={items} cols="lg:grid-cols-4 xl:grid-cols-5" />
      </div>
    </section>
  );
}

export function SolutionsSection({ items }: { items: Solution[] }) {
  if (!items.length) return null;
  return (
    <section id="solutions" aria-labelledby="solutions-title" className="relative py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          id="solutions-title"
          eyebrow="Solutions"
          title={
            <>
              Solutions shaped around <span className="text-gradient">your business</span>
            </>
          }
          subtitle="Choose a starting point. Every solution is scoped to your real requirements, not a fixed product."
        />
        <CardGrid items={items} />
        <Reveal className="mt-10 text-center">
          <a href="#builder" className="btn btn-primary">
            Build your custom package <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Why Approx
// ---------------------------------------------------------------------------

const WHY = [
  { icon: Puzzle, title: "Built Around Your Needs", text: "We start with your requirements and design the technology to fit, instead of forcing you into a fixed product." },
  { icon: Sparkles, title: "AI-Ready Solutions", text: "AI assistants, agents and analytics are part of our core work, so your systems are ready for what's next." },
  { icon: Code2, title: "Custom Development", text: "Web, mobile, desktop and dashboards, engineered by one team with consistent quality." },
  { icon: TrendingUp, title: "Scalable Technology", text: "Architecture planned to grow with your users, data and operations." },
  { icon: HeartHandshake, title: "One Technology Partner", text: "Planning, design, development, testing, deployment and support from a single partner." },
  { icon: InfinityIcon, title: "Ongoing Support", text: "We stay with you after launch with maintenance, improvements and support plans." },
];

export function WhySection() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-[#0a3417] to-brand-900 py-20 text-white sm:py-28">
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.5)_1px,transparent_0)] [background-size:28px_28px]" />
      <div aria-hidden="true" className="absolute -top-40 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-brand-600/25 blur-[140px]" />
      <div className="container-x relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-300">
            Why Approx Technology
          </span>
          <h2 id="about-title" className="heading-lg mt-4 text-3xl sm:text-4xl lg:text-[2.75rem]">
            A technology partner that listens first
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/65 sm:text-lg">
            Approx Technology is an AI and software company. We build our own products, and we build custom technology for
            businesses that need solutions designed around how they actually work.
          </p>
        </Reveal>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={(i % 3) * 0.07}>
              <div className="h-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition duration-300 hover:border-brand-400/40 hover:bg-white/[0.07]">
                <Icon className="h-6 w-6 text-brand-400" aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Technology / capabilities
// ---------------------------------------------------------------------------

const TECH = [
  { icon: Sparkles, label: "AI", text: "Assistants, agents, local & cloud models" },
  { icon: Globe, label: "Web", text: "Websites, web apps & portals" },
  { icon: Smartphone, label: "Mobile", text: "Android & iOS applications" },
  { icon: Monitor, label: "Desktop", text: "Windows applications" },
  { icon: Cloud, label: "Cloud", text: "Hosting, deployment & scaling" },
  { icon: Workflow, label: "Automation", text: "Workflows & business systems" },
  { icon: Plug, label: "APIs", text: "Integrations & third-party services" },
  { icon: Database, label: "Databases", text: "Reliable data design & storage" },
  { icon: TestTube, label: "QA", text: "Testing & quality assurance" },
  { icon: Lock, label: "Security", text: "Secure-by-design practices" },
];

export function TechnologySection() {
  return (
    <section aria-labelledby="tech-title" className="relative py-20 sm:py-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-1/3 -z-10 mx-auto h-1/2 max-w-5xl rounded-full bg-gradient-to-br from-brand-100/60 to-lime-100/40 blur-3xl" />
      <div className="container-x">
        <SectionHeading
          id="tech-title"
          eyebrow="Technology"
          title="Full-stack capability, from AI to deployment"
          subtitle="One team that covers the whole technology stack, so your project moves from idea to production without hand-offs between vendors."
        />
        <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TECH.map(({ icon: Icon, label, text }, i) => (
            <Reveal as="li" key={label} delay={(i % 5) * 0.05}>
              <div className="glass group flex h-full flex-col rounded-2xl p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-900 text-brand-300 transition group-hover:bg-brand-600 group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display font-bold text-ink-900">{label}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink-500">{text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={0.1} className="mx-auto mt-8 flex max-w-2xl items-center gap-4 rounded-3xl border border-ink-200 bg-white p-5 shadow-soft">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <p className="text-sm leading-relaxed text-ink-600">
            Every project goes through planning, testing and deployment checks before it reaches your users.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Case studies
// ---------------------------------------------------------------------------

export function CaseStudiesSection({ items }: { items: CaseStudy[] }) {
  if (!items.length) return null;
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative bg-gradient-to-b from-white to-ink-50/70 py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          id="projects-title"
          eyebrow="Project Showcase"
          title="Projects & case studies"
          subtitle="Selected work delivered by Approx Technology. New projects are added here as they are completed."
        />
        <ul className={`mt-14 grid gap-5 md:grid-cols-2 ${items.length >= 3 ? "lg:grid-cols-3" : "mx-auto max-w-4xl"}`}>
          {items.map((c, i) => (
            <Reveal as="li" key={c.id} delay={(i % 3) * 0.07}>
              <Link
                href={`/case-studies/${c.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-50 via-white to-lime-50">
                  {c.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.images[0]} alt={`${c.name} screenshot`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <Layers className="h-10 w-10 text-brand-300" aria-hidden="true" />
                    </div>
                  )}
                  {c.isPlaceholder && (
                    <span className="absolute left-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                      Placeholder example
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  {c.industry && <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">{c.industry}</p>}
                  <h3 className="mt-2 font-display text-lg font-bold text-ink-900">{c.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-500">{c.description || c.problem}</p>
                  {c.technologies.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {c.technologies.map((t) => (
                        <li key={t} className="rounded-full bg-ink-50 px-2.5 py-1 text-[11.5px] font-medium text-ink-600">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand-700">
                    View project <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// CTA band
// ---------------------------------------------------------------------------

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className="py-16 sm:py-20">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 px-6 py-14 text-center text-white shadow-glow sm:px-12 sm:py-20">
            <div aria-hidden="true" className="absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.25)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.25)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
            <Bot className="relative mx-auto h-10 w-10 text-lime-200" aria-hidden="true" />
            <h2 id="cta-title" className="heading-lg relative mt-4 text-3xl sm:text-5xl">Have an Idea?</h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
              Tell us what you need. We&apos;ll help turn your idea into a working technology solution.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="#builder" className="btn bg-white text-brand-800 shadow-lg hover:bg-brand-50">
                Build My Package <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#contact" className="btn border border-white/40 text-white hover:bg-white/10">
                Talk to Approx Technology
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
