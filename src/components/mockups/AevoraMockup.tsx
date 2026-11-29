"use client";

import {
  Bot,
  Briefcase,
  Building2,
  ChartColumn,
  CircleCheck,
  LayoutDashboard,
  Settings,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { BrowserFrame, Stage } from "./Stage";

const agents = [
  { name: "Ava", role: "HR Agent", task: "Screening applicants", progress: 72, tone: "from-brand-600 to-brand-400" },
  { name: "Max", role: "Sales Agent", task: "Following up leads", progress: 54, tone: "from-emerald-600 to-teal-400" },
  { name: "Noor", role: "Finance Agent", task: "Reconciling invoices", progress: 88, tone: "from-lime-600 to-lime-accent" },
  { name: "Leo", role: "Support Agent", task: "Answering tickets", progress: 63, tone: "from-green-700 to-emerald-400" },
];

const pipeline = [
  { col: "Queued", items: ["Monthly payroll", "Vendor onboarding"] },
  { col: "In progress", items: ["Q4 sales report", "Hiring: designer"] },
  { col: "Done", items: ["Inventory sync", "Client invoices"] },
];

export function AevoraMockup({ compact = false }: { compact?: boolean }) {
  return (
    <Stage width={760} height={compact ? 500 : 540} label="Aevora AI workplace dashboard with AI employees and operations">
      <div className="relative h-full w-full">
        <BrowserFrame url="workspace.aevora.ai" className="absolute right-0 top-0 w-[700px]">
          <div className="flex h-[440px]">
            <aside className="flex w-[56px] flex-col items-center gap-3 border-r border-ink-100 bg-ink-900 py-4 text-ink-400">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-lime-accent font-display text-[13px] font-extrabold text-white">
                Æ
              </div>
              {[LayoutDashboard, Users, Workflow, Briefcase, ChartColumn, Settings].map((Icon, i) => (
                <span key={i} className={`grid h-8 w-8 place-items-center rounded-lg ${i === 1 ? "bg-white/10 text-white" : ""}`}>
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </aside>
            <main className="flex-1 bg-[#f8faf9] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-700">Aevora Workspace</p>
                  <p className="font-display text-[16px] font-bold text-ink-900">AI Workforce</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-ink-600 ring-1 ring-ink-200">
                    <Building2 className="mr-1 inline h-3 w-3" />
                    Head Office
                  </span>
                  <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-semibold text-white">+ Hire AI employee</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {agents.map((a) => (
                  <div key={a.name} className="rounded-xl border border-ink-100 bg-white p-2.5 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className={`grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br ${a.tone} text-white`}>
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-ink-900">{a.name}</p>
                        <p className="truncate text-[9px] text-ink-400">{a.role}</p>
                      </div>
                    </div>
                    <p className="mt-2 truncate text-[9.5px] text-ink-600">{a.task}</p>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-lime-accent" style={{ width: `${a.progress}%` }} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-[8.5px] font-medium text-brand-700">
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-brand-500" /> Working
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-[1.6fr_1fr] gap-2.5">
                <div className="rounded-xl border border-ink-100 bg-white p-3">
                  <p className="mb-2 text-[11px] font-semibold text-ink-900">Operations pipeline</p>
                  <div className="grid grid-cols-3 gap-2">
                    {pipeline.map((p) => (
                      <div key={p.col} className="rounded-lg bg-ink-50 p-1.5">
                        <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wide text-ink-500">{p.col}</p>
                        {p.items.map((it) => (
                          <div key={it} className="mb-1 rounded-md bg-white px-1.5 py-1.5 text-[9.5px] text-ink-700 shadow-sm">
                            {p.col === "Done" && <CircleCheck className="mr-1 inline h-2.5 w-2.5 text-brand-600" />}
                            {it}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-ink-100 bg-white p-3">
                  <p className="mb-2 text-[11px] font-semibold text-ink-900">Team overview</p>
                  {[
                    ["Human team", 12, "bg-ink-700"],
                    ["AI employees", 8, "bg-brand-500"],
                    ["Automations", 15, "bg-lime-accent"],
                  ].map(([l, v, c]) => (
                    <div key={l as string} className="mb-2">
                      <div className="flex justify-between text-[9.5px] text-ink-600">
                        <span>{l}</span>
                        <span className="font-semibold text-ink-900">{v}</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-ink-100">
                        <div className={`h-full rounded-full ${c}`} style={{ width: `${(Number(v) / 15) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                  <div className="mt-2 rounded-lg bg-brand-50 p-2 text-[9px] text-brand-800">
                    <Zap className="mr-1 inline h-3 w-3" />
                    Payroll workflow automated
                  </div>
                </div>
              </div>
            </main>
          </div>
        </BrowserFrame>

        {/* Floating notification */}
        <div className="glass absolute bottom-2 left-0 w-[250px] animate-float rounded-2xl p-3 shadow-[0_24px_48px_-16px_rgba(15,29,22,0.3)]">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 to-lime-accent text-white">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-ink-900">New AI employee onboarded</p>
              <p className="text-[10px] text-ink-500">Finance Assistant · ready to work</p>
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
