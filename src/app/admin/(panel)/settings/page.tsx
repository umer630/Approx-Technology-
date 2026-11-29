import { requireAdminPage } from "@/lib/server/auth";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm, type SettingsGroup } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

const groups: SettingsGroup[] = [
  {
    title: "Company",
    fields: [
      { name: "companyName", label: "Company name", type: "text", required: true },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "description", label: "Company description", type: "textarea", rows: 3, wide: true },
      { name: "footerText", label: "Footer text", type: "textarea", rows: 2, wide: true },
    ],
  },
  {
    title: "Contact details",
    description: "Shown in the contact section and footer. Leave empty to hide.",
    fields: [
      { name: "email", label: "Contact email", type: "email" },
      { name: "whatsapp", label: "WhatsApp number", type: "text", placeholder: "+92 3xx xxxxxxx" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "address", label: "Address / location", type: "text" },
    ],
  },
  {
    title: "Social links",
    fields: [
      { name: "social.linkedin", label: "LinkedIn", type: "url" },
      { name: "social.facebook", label: "Facebook", type: "url" },
      { name: "social.instagram", label: "Instagram", type: "url" },
      { name: "social.x", label: "X (Twitter)", type: "url" },
      { name: "social.youtube", label: "YouTube", type: "url" },
      { name: "social.github", label: "GitHub", type: "url" },
    ],
  },
  {
    title: "SEO & sharing",
    fields: [
      { name: "siteUrl", label: "Website URL", type: "url", help: "e.g. https://approxtechnology.com, used for canonical links and the sitemap." },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2, wide: true },
      { name: "ogImage", label: "Open Graph image (1200×630)", type: "image", help: "Image shown when the site is shared. Leave empty to use the generated default." },
    ],
  },
];

export default async function SettingsPage() {
  await requireAdminPage();
  return (
    <div>
      <PageHeader title="Website Settings" description="General information about Approx Technology used across the website. Secrets (passwords, API keys) are never stored here." />
      <SettingsForm settingsKey="site" groups={groups} />
    </div>
  );
}
