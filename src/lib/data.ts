import "server-only";
import { cache } from "react";
import { getStore } from "@/lib/db";
import {
  homepageSettingsSchema,
  pricingSettingsSchema,
  siteSettingsSchema,
  type CaseStudy,
  type Facility,
  type HeroSlide,
  type HomepageSettings,
  type Package,
  type PricingRule,
  type PricingSettings,
  type Product,
  type SiteSettings,
  type Solution,
  type Video,
} from "@/lib/content/schemas";
import { seedHomepageSettings, seedPricingSettings, seedSiteSettings } from "@/lib/content/seed";

/** Public read layer. Only returns published/active content — never submissions or internal tables. */

const byOrder = <T extends { displayOrder: number }>(a: T, b: T) => a.displayOrder - b.displayOrder;

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const store = await getStore();
  const parsed = siteSettingsSchema.safeParse((await store.getSetting("site")) ?? seedSiteSettings);
  return parsed.success ? parsed.data : seedSiteSettings;
});

export const getHomepageSettings = cache(async (): Promise<HomepageSettings> => {
  const store = await getStore();
  const parsed = homepageSettingsSchema.safeParse((await store.getSetting("homepage")) ?? seedHomepageSettings);
  return parsed.success ? parsed.data : seedHomepageSettings;
});

export const getPricingSettings = cache(async (): Promise<PricingSettings> => {
  const store = await getStore();
  const parsed = pricingSettingsSchema.safeParse((await store.getSetting("pricing")) ?? seedPricingSettings);
  return parsed.success ? parsed.data : seedPricingSettings;
});

export const getPublishedProducts = cache(async (): Promise<Product[]> => {
  const store = await getStore();
  return (await store.list<Product>("products")).filter((p) => p.status === "published").sort(byOrder);
});

export const getPricingData = cache(async () => {
  const store = await getStore();
  const [rules, packages, settings] = await Promise.all([
    store.list<PricingRule>("pricing_rules"),
    store.list<Package>("packages"),
    getPricingSettings(),
  ]);
  return {
    rules: rules.filter((r) => r.active).sort(byOrder),
    packages: packages.filter((p) => p.active).sort(byOrder),
    settings,
  };
});

export type ResolvedSlide = HeroSlide & { product: Product | null; resolvedVisual: Product["visual"] };

export const getHomepageData = cache(async () => {
  const store = await getStore();
  const [products, slides, videos, facilities, solutions, caseStudies, homepage, site, pricing] = await Promise.all([
    getPublishedProducts(),
    store.list<HeroSlide>("hero_slides"),
    store.list<Video>("videos"),
    store.list<Facility>("facilities"),
    store.list<Solution>("solutions"),
    store.list<CaseStudy>("case_studies"),
    getHomepageSettings(),
    getSiteSettings(),
    getPricingData(),
  ]);

  const productById = new Map(products.map((p) => [p.id, p]));
  const resolvedSlides: ResolvedSlide[] = slides
    .filter((s) => s.active)
    .sort(byOrder)
    .map((s) => {
      const product = s.productId ? (productById.get(s.productId) ?? null) : null;
      return { ...s, product, resolvedVisual: s.visual === "product" ? (product?.visual ?? "generic") : s.visual };
    })
    // A slide that points to an unpublished product is hidden with it.
    .filter((s) => !s.productId || s.product);

  const publishedVideos = videos.filter((v) => v.status === "published" && v.url).sort(byOrder);

  return {
    site,
    homepage,
    pricing,
    slides: resolvedSlides,
    products: products.filter((p) => p.showOnHomepage),
    allProducts: products,
    videos: publishedVideos.filter((v) => v.placement === "homepage" || v.placement === "promo"),
    facilities: facilities.filter((f) => f.active).sort(byOrder),
    solutions: solutions.filter((s) => s.active).sort(byOrder),
    caseStudies: caseStudies.filter((c) => c.status === "published").sort(byOrder),
  };
});

export const getProductBySlug = cache(async (slug: string) => {
  const store = await getStore();
  const products = await getPublishedProducts();
  const product = products.find((p) => p.slug === slug) ?? null;
  if (!product) return null;
  const videos = (await store.list<Video>("videos"))
    .filter((v) => v.status === "published" && v.url && v.productId === product.id)
    .sort(byOrder);
  return { product, videos };
});

export const getCaseStudyBySlug = cache(async (slug: string) => {
  const store = await getStore();
  return (
    (await store.list<CaseStudy>("case_studies")).find((c) => c.slug === slug && c.status === "published") ?? null
  );
});
