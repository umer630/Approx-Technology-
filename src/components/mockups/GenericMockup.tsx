"use client";

import { CircleCheck, Sparkles } from "lucide-react";
import { BrowserFrame, Stage } from "./Stage";

/** Fallback visual for products added later without an uploaded image. */
export function GenericMockup({ name, tagline, features }: { name: string; tagline?: string; features?: string[] }) {
  return (
    <Stage width={760} height={500} label={`${name} product interface`}>
      <BrowserFrame url={`${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.app`} className="absolute inset-x-6 top-4">
        <div className="grid h-[400px] grid-cols-[1.1fr_1fr] gap-6 bg-gradient-to-br from-white to-brand-50 p-8">
          <div className="flex flex-col justify-center">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-lime-accent text-white">
              <Sparkles className="h-6 w-6" />
            </span>
            <p className="font-display text-[30px] font-bold leading-tight text-ink-900">{name}</p>
            {tagline && <p className="mt-2 text-[14px] leading-relaxed text-ink-500">{tagline}</p>}
            <div className="mt-5 h-9 w-36 rounded-full bg-brand-600" />
          </div>
          <div className="space-y-3 self-center">
            {(features?.length ? features : ["Modern interface", "Smart automation", "Built by Approx Technology"])
              .slice(0, 4)
              .map((f) => (
                <div key={f} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 shadow-sm">
                  <CircleCheck className="h-5 w-5 text-brand-600" />
                  <span className="text-[13px] font-medium text-ink-800">{f}</span>
                </div>
              ))}
          </div>
        </div>
      </BrowserFrame>
    </Stage>
  );
}
