import { getHomepageData } from "@/lib/data";
import { HeroCarousel } from "@/components/site/HeroCarousel";
import {
  CaseStudiesSection,
  CtaBand,
  FacilitiesSection,
  Highlights,
  ProductsShowcase,
  SolutionsSection,
  TechnologySection,
  WhySection,
} from "@/components/site/sections";
import { VideoShowcase } from "@/components/site/VideoShowcase";
import { ProcessTimeline } from "@/components/site/ProcessTimeline";
import { PackageBuilder } from "@/components/site/PackageBuilder";
import { ContactSection } from "@/components/site/ContactSection";
import { FallbackHero } from "@/components/site/FallbackHero";

// Content is regenerated whenever the admin saves (on-demand revalidation),
// with a periodic refresh as a safety net.
export const revalidate = 300;

export default async function HomePage() {
  const data = await getHomepageData();
  const on = data.homepage.sections;
  const site = data.site;

  const stats = [
    { value: data.allProducts.length, label: "In-house products" },
    { value: data.solutions.length, label: "Solution areas" },
    { value: data.facilities.length, label: "Facility & capability areas" },
    { value: 6, label: "Step delivery process" },
  ].filter((s) => s.value > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.companyName,
    description: site.description,
    ...(site.siteUrl ? { url: site.siteUrl } : {}),
    ...(site.email ? { email: site.email } : {}),
    ...(site.phone ? { telephone: site.phone } : {}),
    sameAs: Object.values(site.social).filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {on.hero && data.slides.length > 0 ? (
        <HeroCarousel slides={data.slides} autoplaySeconds={data.homepage.heroAutoplaySeconds} tagline={site.tagline || "AI • Software • Automation"} />
      ) : (
        <FallbackHero tagline={site.tagline} description={site.description} />
      )}
      {on.highlights && <Highlights stats={stats} />}
      {on.products && <ProductsShowcase products={data.products} />}
      {on.videos && <VideoShowcase videos={data.videos} />}
      {on.facilities && <FacilitiesSection items={data.facilities} />}
      {on.solutions && <SolutionsSection items={data.solutions} />}
      {on.process && <ProcessTimeline />}
      {on.why && <WhySection />}
      {on.technology && <TechnologySection />}
      {on.caseStudies && <CaseStudiesSection items={data.caseStudies} />}
      {on.builder && data.pricing.rules.length > 0 && (
        <PackageBuilder rules={data.pricing.rules} packages={data.pricing.packages} settings={data.pricing.settings} />
      )}
      {on.cta && <CtaBand />}
      {on.contact && (
        <ContactSection site={site} businessTypes={data.pricing.settings.businessTypes} budgetRanges={data.pricing.settings.budgetRanges} />
      )}
    </>
  );
}
