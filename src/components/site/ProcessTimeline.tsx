"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ClipboardList, Hammer, Headset, Rocket, Search, TestTube } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  { n: "01", title: "Understand", text: "We understand your business and requirements.", detail: "Discovery sessions with your team to map goals, users, processes and constraints.", icon: Search },
  { n: "02", title: "Plan", text: "We design the right technology architecture.", detail: "Scope, architecture, platforms and timeline, agreed with you before development starts.", icon: ClipboardList },
  { n: "03", title: "Build", text: "Our team develops the solution.", detail: "Iterative development with regular demos so you see progress and can give feedback early.", icon: Hammer },
  { n: "04", title: "Test", text: "We perform quality assurance and testing.", detail: "Functional, regression and acceptance testing to make sure everything works as expected.", icon: TestTube },
  { n: "05", title: "Deploy", text: "We deploy the application.", detail: "Production deployment, configuration and hand-over, with your team ready to use it.", icon: Rocket },
  { n: "06", title: "Support", text: "We provide ongoing support and improvements.", detail: "Maintenance, monitoring and new improvements as your business grows.", icon: Headset },
];

export function ProcessTimeline() {
  const [active, setActive] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || interacted || reduce) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 3200);
    return () => window.clearInterval(t);
  }, [inView, interacted, reduce]);

  const step = STEPS[active]!;
  const Icon = step.icon;

  return (
    <section id="process" aria-labelledby="process-title" className="relative py-20 sm:py-28">
      <div className="container-x" ref={ref}>
        <SectionHeading
          id="process-title"
          eyebrow="How We Work"
          title="A clear process from idea to support"
          subtitle="Six steps that keep every project transparent, on track and built around your requirements."
        />

        {/* Progress rail */}
        <div className="relative mt-14">
          <div className="absolute left-0 right-0 top-6 hidden h-[2px] bg-ink-100 md:block" aria-hidden="true">
            <motion.div
              className="h-full bg-gradient-to-r from-brand-600 to-lime-accent"
              animate={{ width: `${(active / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 md:gap-4">
            {STEPS.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={s.n}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(i);
                      setInteracted(true);
                    }}
                    onMouseEnter={() => {
                      setActive(i);
                      setInteracted(true);
                    }}
                    aria-current={on ? "step" : undefined}
                    className={`group relative flex w-full flex-col items-start rounded-2xl border p-4 text-left transition md:items-center md:border-0 md:bg-transparent md:p-0 md:text-center ${
                      on ? "border-brand-300 bg-white shadow-soft" : "border-ink-200 bg-white/60"
                    }`}
                  >
                    <span
                      className={`relative z-10 grid h-12 w-12 place-items-center rounded-2xl font-display text-sm font-bold transition duration-300 ${
                        on
                          ? "bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-glow"
                          : done
                            ? "bg-brand-100 text-brand-700"
                            : "bg-white text-ink-500 ring-1 ring-ink-200"
                      }`}
                    >
                      {s.n}
                    </span>
                    <span className={`mt-3 font-display text-base font-bold ${on ? "text-ink-900" : "text-ink-600"}`}>{s.title}</span>
                    <span className="mt-1 text-[13px] leading-snug text-ink-500">{s.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mx-auto mt-10 max-w-3xl" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="flex items-start gap-4 rounded-3xl border border-ink-200 bg-gradient-to-br from-white to-brand-50/60 p-6 shadow-soft"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink-900 text-brand-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Step {step.n}</p>
                <p className="mt-1 font-display text-xl font-bold text-ink-900">{step.title}</p>
                <p className="mt-1.5 leading-relaxed text-ink-500">{step.detail}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
