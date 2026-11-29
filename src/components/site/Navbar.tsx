"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { NAV_LINKS } from "./nav-links";

export function Navbar({ companyName }: { companyName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view (homepage only).
  useEffect(() => {
    if (pathname !== "/") return;
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div
        className={`transition-all duration-300 ${
          scrolled ? "border-b border-ink-200/70 bg-white/85 py-2 shadow-[0_8px_30px_-20px_rgba(15,29,22,0.25)] backdrop-blur-xl" : "bg-transparent py-4"
        }`}
      >
        <nav className="container-x flex items-center justify-between gap-6" aria-label="Main">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${companyName} home`}>
            <Image
              src="/brand/logo-128.png"
              alt=""
              width={44}
              height={44}
              priority
              className={`transition-all duration-300 ${scrolled ? "h-9 w-9" : "h-11 w-11"}`}
            />
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-extrabold tracking-tight text-ink-900">
                {companyName.split(" ")[0]}
              </span>
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.22em] text-brand-600">
                {companyName.split(" ").slice(1).join(" ") || "Technology"}
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => {
              const isActive = pathname === "/" && active === l.id;
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                      isActive ? "text-brand-700" : "text-ink-600 hover:text-ink-900"
                    }`}
                  >
                    {isActive && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-brand-50" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                    )}
                    {l.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <Link href="/#builder" className="btn btn-primary hidden !py-2.5 sm:inline-flex">
              Build Your Package <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-ink-200 bg-white text-ink-800 lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-0 -z-10 h-dvh overflow-y-auto bg-white/95 px-5 pb-10 pt-24 backdrop-blur-xl lg:hidden"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-xl font-semibold text-ink-900 hover:bg-brand-50"
                  >
                    {l.label}
                    <ArrowRight className="h-5 w-5 text-ink-300" />
                  </a>
                </motion.li>
              ))}
            </ul>
            <Link href="/#builder" onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full !py-4">
              Build Your Package <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
