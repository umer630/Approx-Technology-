import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="pb-20 pt-32 sm:pt-40">
      <div className="container-x max-w-3xl">
        <h1 className="heading-xl text-4xl text-ink-900 sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-ink-400">Last updated: {updated}</p>
        <div className="mt-10 space-y-6 text-[16px] leading-relaxed text-ink-600 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink-900 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </article>
  );
}
