import Link from "next/link";
import { AlertTriangle, Boxes, Film, Images, Inbox, Mail, Sparkles, Users } from "lucide-react";
import { requireAdminPage } from "@/lib/server/auth";
import { getStore } from "@/lib/db";
import { authConfigProblem } from "@/lib/server/auth";
import type { ActivityEntry, ContactMessage, CustomRequest } from "@/lib/content/schemas";
import { RecentRequests } from "@/components/admin/RecentRequests";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAdminPage();
  const store = await getStore();
  const [products, slides, videos, requests, messages, leads, activity] = await Promise.all([
    store.list("products"),
    store.list("hero_slides"),
    store.list("videos"),
    store.list<CustomRequest>("custom_requests"),
    store.list<ContactMessage>("contact_messages"),
    store.list("leads"),
    store.list<ActivityEntry>("activity"),
  ]);

  const newRequests = requests.filter((r) => r.status === "new").length;
  const newMessages = messages.filter((m) => m.status === "new").length;
  const cards = [
    { label: "Total Products", value: products.length, href: "/admin/products", icon: Boxes },
    { label: "Active Products", value: products.filter((p) => p.status === "published").length, href: "/admin/products", icon: Sparkles },
    { label: "Hero Slides", value: slides.filter((s) => s.active).length, href: "/admin/hero-slides", icon: Images, sub: `${slides.length} total` },
    { label: "Videos", value: videos.length, href: "/admin/videos", icon: Film },
    { label: "Package Requests", value: requests.length, href: "/admin/requests", icon: Inbox },
    { label: "Contact Requests", value: messages.length, href: "/admin/messages", icon: Mail },
    { label: "New Requests", value: newRequests + newMessages, href: "/admin/requests?status=new", icon: Inbox, highlight: newRequests + newMessages > 0 },
    { label: "Leads", value: leads.length, href: "/admin/leads", icon: Users },
  ];

  const recent = [...requests]
    .filter((r) => r.status !== "archived")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6)
    .map((r) => ({
      id: r.id,
      name: r.name,
      company: r.company,
      requirement: (r.estimate?.includes ?? []).slice(0, 4).join(", ") || r.requirements.slice(0, 80),
      budget: r.budget,
      estimate: r.estimate ? { min: r.estimate.min, max: r.estimate.max, currency: r.estimate.currency } : null,
      createdAt: r.createdAt,
      status: r.status,
    }));

  const recentActivity = [...activity].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  const problem = authConfigProblem();

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your website content and customer requests." />

      {!store.persistent && (
        <div role="alert" className="mb-6 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Changes are not being saved permanently.</p>
            <p className="mt-0.5">This deployment has no database configured, so edits and customer requests will be lost on restart. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see README).</p>
          </div>
        </div>
      )}
      {problem && (
        <div role="alert" className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{problem}</div>
      )}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, href, icon: Icon, highlight, sub }) => (
          <li key={label}>
            <Link href={href} className={`block rounded-2xl border bg-white p-4 transition hover:shadow-soft ${highlight ? "border-brand-300 ring-2 ring-brand-100" : "border-ink-200"}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink-500">{label}</span>
                <Icon className={`h-4 w-4 ${highlight ? "text-brand-600" : "text-ink-300"}`} />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-ink-900">{value}</p>
              {sub && <p className="text-xs text-ink-400">{sub}</p>}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="recent-title" className="rounded-2xl border border-ink-200 bg-white">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h2 id="recent-title" className="font-display text-lg font-bold text-ink-900">Recent customer requests</h2>
            <Link href="/admin/requests" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          <RecentRequests initial={recent} />
        </section>

        <section aria-labelledby="activity-title" className="rounded-2xl border border-ink-200 bg-white">
          <div className="border-b border-ink-100 px-5 py-4">
            <h2 id="activity-title" className="font-display text-lg font-bold text-ink-900">Recent activity</h2>
          </div>
          {recentActivity.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-500">No activity yet.</p>
          ) : (
            <ul className="divide-y divide-ink-100">
              {recentActivity.map((a) => (
                <li key={a.id} className="px-5 py-3 text-sm">
                  <p className="text-ink-800">
                    <span className="font-semibold">{a.action}</span> {a.label && <span className="text-ink-500">· {a.label}</span>}
                  </p>
                  <p className="text-xs text-ink-400">
                    {a.collection.replace(/_/g, " ")} · {new Date(a.createdAt).toLocaleString("en-GB")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
