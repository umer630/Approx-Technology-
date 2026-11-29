import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCaseStudyBySlug } from "@/lib/data";
import { MediaImage } from "@/components/ui/MediaImage";
import { VideoPlayer } from "@/components/site/VideoPlayer";
import { CtaBand } from "@/components/site/sections";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCaseStudyBySlug(slug);
  if (!c) return { title: "Project not found" };
  return {
    title: c.name,
    description: c.description || c.problem,
    alternates: { canonical: `/case-studies/${c.slug}` },
    ...(c.isPlaceholder ? { robots: { index: false } } : {}),
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const c = await getCaseStudyBySlug(slug);
  if (!c) notFound();

  const blocks = [
    ["The challenge", c.problem],
    ["Our solution", c.solution],
    ["Results", c.results],
  ].filter(([, v]) => v);

  return (
    <>
      <article className="pb-10 pt-28 sm:pt-36">
        <div className="container-x max-w-4xl">
          <Link href="/#projects" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" /> All projects
          </Link>
          {c.isPlaceholder && (
            <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              This is placeholder content that demonstrates the case study layout. It does not describe a real client project.
            </p>
          )}
          {c.industry && <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-brand-700">{c.industry}</p>}
          <h1 className="heading-xl mt-3 text-4xl text-ink-900 sm:text-5xl">{c.name}</h1>
          {c.description && <p className="mt-5 text-lg leading-relaxed text-ink-500">{c.description}</p>}
          {c.technologies.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {c.technologies.map((t) => (
                <li key={t} className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 ring-1 ring-brand-100">{t}</li>
              ))}
            </ul>
          )}
          {c.images[0] && (
            <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl border border-ink-200">
              <MediaImage src={c.images[0]} alt={`${c.name} screenshot`} priority />
            </div>
          )}
          <div className="mt-10 grid gap-5">
            {blocks.map(([title, body]) => (
              <section key={title} className="card p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-ink-900">{title}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-600">{body}</p>
              </section>
            ))}
          </div>
          {c.images.length > 1 && (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {c.images.slice(1).map((src, i) => (
                <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-ink-200">
                  <MediaImage src={src} alt={`${c.name} screenshot ${i + 2}`} sizes="(min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          )}
          {c.video && (
            <div className="mt-10">
              <VideoPlayer url={c.video} title={`${c.name} video`} />
            </div>
          )}
        </div>
      </article>
      <CtaBand />
    </>
  );
}
