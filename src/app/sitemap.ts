import type { MetadataRoute } from "next";
import { getHomepageData, getSiteSettings } from "@/lib/data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, data] = await Promise.all([getSiteSettings(), getHomepageData()]);
  const base = (site.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...data.allProducts.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...data.caseStudies.filter((c) => !c.isPlaceholder).map((c) => ({ url: `${base}/case-studies/${c.slug}`, lastModified: c.updatedAt, priority: 0.6 })),
    { url: `${base}/privacy`, priority: 0.2 },
    { url: `${base}/terms`, priority: 0.2 },
  ];
}
