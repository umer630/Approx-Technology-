import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ExternalLink } from "lucide-react";
import { getProductBySlug, getPublishedProducts } from "@/lib/data";
import { ProductVisual } from "@/components/mockups/ProductVisual";
import { MediaImage } from "@/components/ui/MediaImage";
import { Reveal } from "@/components/ui/Reveal";
import { VideoPlayer } from "@/components/site/VideoPlayer";
import { CtaBand } from "@/components/site/sections";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPublishedProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "Product not found" };
  const { product } = data;
  return {
    title: product.name,
    description: product.description || product.tagline,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description: product.description, ...(product.image ? { images: [product.image] } : {}) },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) notFound();
  const { product, videos } = data;
  const allVideos = [
    ...(product.video ? [{ id: "product-video", url: product.video, poster: "", title: `${product.name} video`, autoplay: false }] : []),
    ...videos,
  ];

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-28 sm:pt-36">
        <div aria-hidden="true" className="grid-bg absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div aria-hidden="true" className="absolute -top-40 right-0 -z-10 h-[520px] w-[620px] rounded-full bg-brand-200/40 blur-[120px]" />
        <div className="container-x">
          <Link href="/#products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-brand-700">
            <ArrowLeft className="h-4 w-4" /> All products
          </Link>
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              {product.statusLabel && <p className="eyebrow">{product.statusLabel}</p>}
              <h1 className="heading-xl mt-5 text-5xl text-ink-900 sm:text-6xl">
                <span className="text-gradient">{product.name}</span>
              </h1>
              {product.tagline && <p className="mt-4 font-display text-xl font-semibold text-ink-800">{product.tagline}</p>}
              <p className="mt-4 text-lg leading-relaxed text-ink-500">{product.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {product.url ? (
                  <a href={product.url} target={product.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="btn btn-primary">
                    Visit {product.name} <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <Link href="/#contact" className="btn btn-primary">
                    Ask about {product.name} <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link href="/#builder" className="btn btn-secondary">Build Your Solution</Link>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <ProductVisual visual={product.visual} image={product.image} name={product.name} tagline={product.tagline} features={product.features} priority />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <h2 className="heading-lg text-3xl text-ink-900">About {product.name}</h2>
            <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-ink-600">
              {(product.longDescription || product.description).split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
          <div className="space-y-5">
            {product.features.length > 0 && (
              <Reveal delay={0.05} className="card p-6">
                <h3 className="font-display text-lg font-bold text-ink-900">Key features</h3>
                <ul className="mt-4 space-y-2.5">
                  {product.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-ink-700">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" /> {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {product.benefits.length > 0 && (
              <Reveal delay={0.1} className="rounded-3xl bg-gradient-to-br from-brand-700 to-brand-500 p-6 text-white">
                <h3 className="font-display text-lg font-bold">Benefits</h3>
                <ul className="mt-4 space-y-2.5">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex gap-2.5 text-white/90">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-lime-200" /> {b}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {product.screenshots.length > 0 && (
        <section className="py-12" aria-label="Screenshots">
          <div className="container-x">
            <h2 className="heading-lg text-2xl text-ink-900">Screenshots</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {product.screenshots.map((src, i) => (
                <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-ink-200 bg-ink-50">
                  <MediaImage src={src} alt={`${product.name} screenshot ${i + 1}`} sizes="(min-width: 1024px) 33vw, 100vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {allVideos.length > 0 && (
        <section className="py-12" aria-label="Videos">
          <div className="container-x grid gap-6 md:grid-cols-2">
            {allVideos.map((v) => (
              <VideoPlayer key={v.id} url={v.url} poster={v.poster} title={v.title} autoplay={v.autoplay} />
            ))}
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
