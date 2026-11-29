import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/data";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteSettings();
  const base = site.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/api/"] }],
    ...(base ? { sitemap: `${base.replace(/\/$/, "")}/sitemap.xml` } : {}),
  };
}
