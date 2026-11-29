import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteSettings } from "@/lib/data";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const title = site.seoTitle || site.companyName;
  const description = site.seoDescription || site.description;
  const base = site.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const ogImage = site.ogImage || "/og";
  return {
    metadataBase: new URL(base),
    title: { default: title, template: `%s | ${site.companyName}` },
    description,
    applicationName: site.companyName,
    keywords: ["AI", "software development", "automation", "custom software", "Approx AI", "Aevora", "Smart Food", "Pakistan"],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: site.companyName,
      title,
      description,
      url: "/",
      images: [{ url: ogImage, width: 1200, height: 630, alt: site.companyName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${jakarta.variable} antialiased`}>
      <body className="min-h-dvh bg-white">{children}</body>
    </html>
  );
}
