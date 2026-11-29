"use client";

import { Bike, ChefHat, Coffee, Flame, Leaf, Pizza, Salad, Search, ShoppingBag, Soup, Sparkles, Star } from "lucide-react";
import { PhoneFrame, Stage } from "./Stage";

const dishes = [
  { name: "Garden Bowl", meta: "Healthy · 15 min", price: "1,150", Icon: Salad, bg: "from-lime-200 via-brand-100 to-white", fg: "text-brand-700" },
  { name: "Wood-fired Pizza", meta: "Italian · 25 min", price: "1,890", Icon: Pizza, bg: "from-amber-100 via-orange-50 to-white", fg: "text-orange-600" },
  { name: "Chicken Soup", meta: "Comfort · 12 min", price: "790", Icon: Soup, bg: "from-yellow-100 via-amber-50 to-white", fg: "text-amber-600" },
];

export function SmartFoodMockup({ compact = false }: { compact?: boolean }) {
  return (
    <Stage width={760} height={compact ? 500 : 520} label="Smart Food mobile app showing food discovery, ordering and order tracking">
      <div className="relative h-full w-full">
        {/* Soft plate */}
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-brand-100 via-white to-lime-100 blur-[2px]" />

        {/* Back phone: order tracking */}
        <PhoneFrame className="absolute left-[110px] top-[36px] h-[420px] w-[215px] -rotate-6 opacity-95">
          <div className="flex h-full flex-col bg-white pt-10">
            <div className="px-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700">Order #2048</p>
              <p className="font-display text-[15px] font-bold text-ink-900">On its way</p>
            </div>
            <div className="relative mx-4 mt-3 h-[150px] overflow-hidden rounded-2xl bg-[#eef6ef]">
              <svg viewBox="0 0 200 150" className="absolute inset-0 h-full w-full">
                <path d="M10 130 C 60 120, 50 60, 100 70 S 160 30, 190 20" fill="none" stroke="#188a2e" strokeWidth="3" strokeDasharray="6 5" />
                <circle cx="10" cy="130" r="6" fill="#0f1d16" />
                <circle cx="190" cy="20" r="7" fill="#26a63b" />
              </svg>
              <div className="absolute left-[44%] top-[38%] grid h-8 w-8 place-items-center rounded-full bg-white shadow-md">
                <Bike className="h-4 w-4 text-brand-700" />
              </div>
            </div>
            <div className="mx-4 mt-3 space-y-2">
              {[
                ["Order confirmed", true],
                ["Preparing your food", true],
                ["Out for delivery", true],
                ["Delivered", false],
              ].map(([l, done]) => (
                <div key={l as string} className="flex items-center gap-2 text-[10px]">
                  <span className={`h-2.5 w-2.5 rounded-full ${done ? "bg-brand-500" : "bg-ink-200"}`} />
                  <span className={done ? "font-medium text-ink-800" : "text-ink-400"}>{l}</span>
                </div>
              ))}
            </div>
            <div className="mx-4 mt-auto mb-5 rounded-xl bg-ink-900 p-2.5 text-[10px] text-white">Arriving in about 12 min</div>
          </div>
        </PhoneFrame>

        {/* Front phone: discovery */}
        <PhoneFrame className="absolute left-[380px] top-[6px] h-[480px] w-[245px] rotate-2">
          <div className="flex h-full flex-col bg-[#fbfdfb] pt-10">
            <div className="flex items-center justify-between px-4">
              <div>
                <p className="text-[10px] text-ink-500">Good evening</p>
                <p className="font-display text-[15px] font-bold text-ink-900">What would you like?</p>
              </div>
              <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-white">
                <ChefHat className="h-4 w-4" />
              </div>
            </div>
            <div className="mx-4 mt-3 flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-[10px] text-ink-400">
              <Search className="h-3.5 w-3.5" /> Search dishes, restaurants…
            </div>
            <div className="no-scrollbar mt-3 flex gap-1.5 overflow-hidden px-4">
              {[
                ["Healthy", Leaf, true],
                ["Pizza", Pizza, false],
                ["Spicy", Flame, false],
                ["Coffee", Coffee, false],
              ].map(([l, Icon, on]) => {
                const I = Icon as typeof Leaf;
                return (
                  <span
                    key={l as string}
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[9.5px] font-medium ${
                      on ? "bg-brand-600 text-white" : "bg-white text-ink-600 ring-1 ring-ink-200"
                    }`}
                  >
                    <I className="h-3 w-3" /> {l as string}
                  </span>
                );
              })}
            </div>
            <div className="mx-4 mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-brand-700">
              <Sparkles className="h-3 w-3" /> Recommended for you
            </div>
            <div className="mt-2 space-y-2 px-4">
              {dishes.map(({ name, meta, price, Icon, bg, fg }) => (
                <div key={name} className="flex items-center gap-2.5 rounded-2xl border border-ink-100 bg-white p-2 shadow-sm">
                  <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${bg}`}>
                    <Icon className={`h-7 w-7 ${fg}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold text-ink-900">{name}</p>
                    <p className="text-[9px] text-ink-400">{meta}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-ink-900">PKR {price}</span>
                      <span className="flex items-center gap-0.5 text-[9px] text-ink-500">
                        <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" /> 4.8
                      </span>
                    </div>
                  </div>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-[12px] font-bold text-white">+</span>
                </div>
              ))}
            </div>
            <div className="mx-4 mt-auto mb-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 px-3 py-2.5 text-white">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold">
                <ShoppingBag className="h-3.5 w-3.5" /> 2 items
              </span>
              <span className="text-[10px] font-semibold">Checkout · PKR 3,040</span>
            </div>
          </div>
        </PhoneFrame>

        <div className="glass absolute bottom-6 left-[20px] w-[200px] animate-float rounded-2xl p-3 shadow-[0_24px_48px_-16px_rgba(15,29,22,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700">Kitchen dashboard</p>
          <p className="mt-1 text-[11.5px] font-semibold text-ink-900">Menu updated</p>
          <p className="text-[10px] text-ink-500">New items are live for customers</p>
        </div>
      </div>
    </Stage>
  );
}
