import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };
export const revalidate = 3600;

export default async function TermsPage() {
  const site = await getSiteSettings();
  return (
    <LegalPage title="Terms of Use" updated="2026">
      <p>
        By using this website you agree to these terms. They are provided as a starting template; please review them with your legal advisor.
      </p>
      <h2>Website content</h2>
      <p>Content on this website is provided for general information about {site.companyName} and its products and services.</p>
      <h2>Estimates are not quotations</h2>
      <p>
        Prices shown by the package builder are estimated starting ranges based on your selections. They are not a final or binding quotation.
        A final quotation is only provided by {site.companyName} in writing after reviewing your requirements.
      </p>
      <h2>Intellectual property</h2>
      <p>The {site.companyName} name, logo, product names and website content belong to {site.companyName} unless stated otherwise.</p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent through the contact form on our homepage.</p>
    </LegalPage>
  );
}
