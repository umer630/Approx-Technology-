import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Product, SiteSettings } from "@/lib/content/schemas";
import { SocialIcons } from "@/components/ui/SocialIcons";
import { whatsappLink } from "@/lib/utils";

const companyLinks = [
  { label: "Home", href: "/#top" },
  { label: "Products", href: "/#products" },
  { label: "Solutions", href: "/#solutions" },
  { label: "Facilities", href: "/#facilities" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function Footer({ site, products }: { site: SiteSettings; products: Pick<Product, "name" | "slug">[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-ink-200 bg-gradient-to-b from-white to-brand-50/60">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/brand/logo-128.png" alt="" width={52} height={52} className="h-13 w-13" />
            <span className="font-display text-xl font-extrabold text-ink-900">{site.companyName}</span>
          </Link>
          <p className="mt-4 text-sm font-semibold tracking-wide text-brand-700">AI • Software • Automation • Custom Technology</p>
          {site.footerText && <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-500">{site.footerText}</p>}
          <SocialIcons social={site.social} className="mt-6" />
        </div>

        <nav aria-label="Company">
          <h3 className="text-sm font-semibold text-ink-900">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {companyLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-ink-500 transition hover:text-brand-700">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="text-ink-500 transition hover:text-brand-700">Privacy Policy</Link>
            </li>
            <li>
              <Link href="/terms" className="text-ink-500 transition hover:text-brand-700">Terms</Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Products">
          <h3 className="text-sm font-semibold text-ink-900">Products</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="text-ink-500 transition hover:text-brand-700">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold text-ink-900">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-ink-500">
            {site.email && (
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href={`mailto:${site.email}`} className="hover:text-brand-700">{site.email}</a>
              </li>
            )}
            {site.whatsapp && (
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href={whatsappLink(site.whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700">
                  WhatsApp {site.whatsapp}
                </a>
              </li>
            )}
            {site.phone && (
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <a href={`tel:${site.phone.replace(/\s+/g, "")}`} className="hover:text-brand-700">{site.phone}</a>
              </li>
            )}
            {site.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{site.address}</span>
              </li>
            )}
            <li>
              <Link href="/#contact" className="btn btn-secondary mt-1 !py-2 text-sm">Send us a message</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-200/70">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-ink-400 sm:flex-row">
          <p>© {year} {site.companyName}. All rights reserved.</p>
          <p>{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
