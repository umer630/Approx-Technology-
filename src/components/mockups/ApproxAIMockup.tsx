"use client";

import { ArrowUp, CalendarCheck, FileText, MessageCircle, Mic, Paperclip, Plus, Search, Sparkles } from "lucide-react";
import { BrowserFrame, PhoneFrame, Stage } from "./Stage";

const history = ["Weekly sales summary", "Client proposal draft", "Product launch plan", "Meeting notes → tasks", "Hiring post for designer"];

export function ApproxAIMockup({ compact = false }: { compact?: boolean }) {
  return (
    <Stage width={760} height={compact ? 500 : 540} label="Approx AI assistant interface on a laptop and phone">
      <div className="relative h-full w-full">
        <BrowserFrame url="app.approx.ai" className="absolute left-0 top-0 w-[660px]">
          <div className="flex h-[420px]">
            {/* Sidebar */}
            <aside className="flex w-[180px] flex-col border-r border-ink-100 bg-[#fbfdfb] p-3">
              <div className="mb-3 flex items-center gap-2 px-1">
                <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-lime-accent text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="font-display text-[13px] font-bold text-ink-900">Approx AI</span>
              </div>
              <div className="mb-3 flex items-center gap-1.5 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-semibold text-white">
                <Plus className="h-3.5 w-3.5" /> New chat
              </div>
              <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-ink-100 bg-white px-2 py-1.5 text-[10px] text-ink-400">
                <Search className="h-3 w-3" /> Search chats
              </div>
              <p className="mb-1 px-1 text-[9px] font-semibold uppercase tracking-wider text-ink-400">Recent</p>
              {history.map((h, i) => (
                <div
                  key={h}
                  className={`mb-0.5 flex items-center gap-1.5 truncate rounded-md px-2 py-1.5 text-[10.5px] ${
                    i === 0 ? "bg-brand-50 font-semibold text-brand-800" : "text-ink-600"
                  }`}
                >
                  <MessageCircle className="h-3 w-3 shrink-0" /> {h}
                </div>
              ))}
              <div className="mt-auto rounded-xl bg-gradient-to-br from-brand-50 to-white p-2.5 ring-1 ring-brand-100">
                <p className="text-[10px] font-semibold text-brand-800">Today&apos;s focus</p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-ink-500">3 tasks planned · 2 drafts ready</p>
              </div>
            </aside>

            {/* Conversation */}
            <main className="flex flex-1 flex-col bg-white">
              <div className="flex items-center justify-between border-b border-ink-100 px-5 py-2.5">
                <div>
                  <p className="text-[12px] font-semibold text-ink-900">Weekly sales summary</p>
                  <p className="text-[9.5px] text-ink-400">Business assistant</p>
                </div>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] font-semibold text-brand-700">● Online</span>
              </div>
              <div className="flex-1 space-y-3 overflow-hidden px-5 py-4">
                <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md bg-ink-900 px-3.5 py-2.5 text-[11px] leading-relaxed text-white">
                  Summarise this week&apos;s sales report and draft a short update email for the team.
                </div>
                <div className="flex max-w-[88%] gap-2.5">
                  <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-lime-accent text-white">
                    <Sparkles className="h-3 w-3" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md border border-ink-100 bg-[#fbfdfb] px-3.5 py-3 text-[11px] leading-relaxed text-ink-700">
                    <p className="font-semibold text-ink-900">Here&apos;s your summary:</p>
                    <ul className="mt-1.5 space-y-1">
                      <li className="flex gap-1.5"><span className="text-brand-600">●</span> Strongest day was Thursday, led by repeat customers.</li>
                      <li className="flex gap-1.5"><span className="text-brand-600">●</span> Two regions are trending up compared to last week.</li>
                      <li className="flex gap-1.5"><span className="text-brand-600">●</span> Follow up on 4 pending quotations.</li>
                    </ul>
                    <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-ink-100 bg-white p-2">
                      <div className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-700">
                        <FileText className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold text-ink-900">Team update email</p>
                        <p className="text-[9.5px] text-ink-400">Draft ready · 142 words</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ml-auto max-w-[60%] rounded-2xl rounded-br-md bg-ink-900 px-3.5 py-2.5 text-[11px] text-white">
                  Great, add the follow-ups to my task list.
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-lime-accent text-white">
                    <Sparkles className="h-3 w-3" />
                  </div>
                  <div className="flex gap-1 rounded-full border border-ink-100 bg-[#fbfdfb] px-3 py-2">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500"
                        style={{ animationDelay: `${i * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-5 pb-4">
                <div className="flex items-center gap-2 rounded-2xl border border-ink-200 bg-white px-3 py-2 shadow-sm">
                  <Paperclip className="h-3.5 w-3.5 text-ink-400" />
                  <span className="flex-1 text-[11px] text-ink-400">Ask Approx AI anything…</span>
                  <Mic className="h-3.5 w-3.5 text-ink-400" />
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </main>
          </div>
        </BrowserFrame>

        {/* Phone */}
        <PhoneFrame className="absolute bottom-0 right-0 h-[400px] w-[200px] animate-float">
          <div className="flex h-full flex-col bg-[#fbfdfb] pt-9">
            <div className="flex items-center gap-1.5 px-3 pb-2">
              <div className="grid h-5 w-5 place-items-center rounded-md bg-gradient-to-br from-brand-600 to-lime-accent text-white">
                <Sparkles className="h-3 w-3" />
              </div>
              <span className="font-display text-[11px] font-bold">Approx AI</span>
            </div>
            <div className="flex-1 space-y-2 px-3">
              <div className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-ink-900 px-2.5 py-1.5 text-[9px] text-white">
                Plan my day
              </div>
              <div className="rounded-xl rounded-tl-sm border border-ink-100 bg-white p-2 text-[9px] text-ink-700">
                <p className="mb-1 font-semibold text-ink-900">Your plan</p>
                {["09:30 Client call", "11:00 Review proposal", "14:00 Team sync", "16:30 Follow-ups"].map((t) => (
                  <p key={t} className="flex items-center gap-1 py-0.5">
                    <CalendarCheck className="h-2.5 w-2.5 text-brand-600" /> {t}
                  </p>
                ))}
              </div>
              <div className="rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 p-2 text-[9px] text-white">
                <p className="font-semibold">Smart suggestion</p>
                <p className="opacity-90">Send the proposal before the 11:00 review.</p>
              </div>
            </div>
            <div className="m-3 flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-2.5 py-1.5 text-[8.5px] text-ink-400">
              Message… <ArrowUp className="ml-auto h-3 w-3 text-brand-600" />
            </div>
          </div>
        </PhoneFrame>
      </div>
    </Stage>
  );
}
