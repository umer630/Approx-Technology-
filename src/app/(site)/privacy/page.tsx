import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export const revalidate = 3600;

export default async function PrivacyPage() {
  const site = await getSiteSettings();
  return (
    <LegalPage title="Privacy Policy" updated="2026">
      <p>
        This policy explains how {site.companyName} (&quot;we&quot;, &quot;us&quot;) handles information you share through this website.
        Please review it with your legal advisor before relying on it; it is provided as a starting template.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>Details you submit in the contact form or the package builder, such as your name, email, phone/WhatsApp number, company and project requirements.</li>
        <li>Basic technical information needed to operate and protect the website, such as IP address for rate limiting and security.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To respond to your enquiry and prepare quotations.</li>
        <li>To keep track of project discussions with you.</li>
        <li>To protect the website from spam and abuse.</li>
      </ul>
      <h2>Sharing</h2>
      <p>We do not sell your information. We only share it with service providers that host and operate this website, under appropriate safeguards.</p>
      <h2>Retention and your rights</h2>
      <p>
        We keep enquiry information only as long as needed for the purposes above. You can ask us to access, correct or delete your information
        {site.email ? <> by writing to <a className="text-brand-700 underline" href={`mailto:${site.email}`}>{site.email}</a></> : " through the contact form"}.
      </p>
    </LegalPage>
  );
}
