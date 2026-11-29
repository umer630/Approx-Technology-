"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  Building2,
  ExternalLink,
  Film,
  FolderOpen,
  Home,
  Images,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Settings,
  Tags,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "./Toast";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/hero-slides", label: "Hero Slides", icon: Images },
  { href: "/admin/videos", label: "Videos", icon: Film },
  { href: "/admin/facilities", label: "Facilities", icon: Building2 },
  { href: "/admin/solutions", label: "Solutions", icon: Layers },
  { href: "/admin/pricing", label: "Packages & Pricing", icon: Tags },
  { href: "/admin/case-studies", label: "Case Studies", icon: Wrench },
  { href: "/admin/requests", label: "Customer Requests", icon: Inbox, badge: "requests" },
  { href: "/admin/messages", label: "Contact Messages", icon: Mail, badge: "messages" },
  { href: "/admin/leads", label: "Leads", icon: Users },
  { href: "/admin/media", label: "Media", icon: FolderOpen },
  { href: "/admin/homepage", label: "Homepage Control", icon: Home },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
];

export function AdminShell({ children, counts }: { children: ReactNode; counts: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
    router.replace("/admin?loggedOut=1");
    router.refresh();
  };

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-4 py-5">
        <Image src="/brand/logo-128.png" alt="" width={36} height={36} />
        <div className="leading-tight">
          <p className="font-display text-sm font-extrabold text-ink-900">Approx Technology</p>
          <p className="text-[11px] font-medium text-ink-400">Admin panel</p>
        </div>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          const count = badge ? counts[badge] : 0;
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-brand-50 text-brand-800" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-brand-600" : "text-ink-400"}`} />
                <span className="flex-1">{label}</span>
                {count > 0 && <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-ink-100 p-3">
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-50">
          <ExternalLink className="h-4 w-4 text-ink-400" /> View website
        </a>
        <button type="button" onClick={logout} disabled={loggingOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" /> {loggingOut ? "Signing out…" : "Logout"}
        </button>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-[#f6f8f7]">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-ink-200 bg-white lg:block">{nav}</aside>
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <Image src="/brand/logo-128.png" alt="" width={30} height={30} />
            <span className="font-display text-sm font-bold">Admin</span>
          </div>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg border border-ink-200 p-2">
            <Menu className="h-5 w-5" />
          </button>
        </header>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink-950/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-5 rounded-lg p-1.5 hover:bg-ink-100">
                <X className="h-5 w-5" />
              </button>
              {nav}
            </aside>
          </div>
        )}
        <main className="px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
