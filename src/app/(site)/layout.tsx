import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { getPublishedProducts, getSiteSettings } from "@/lib/data";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, products] = await Promise.all([getSiteSettings(), getPublishedProducts()]);
  return (
    <>
      <Navbar companyName={site.companyName} />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <Footer site={site} products={products.map(({ name, slug }) => ({ name, slug }))} />
    </>
  );
}
