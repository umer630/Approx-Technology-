import {
  AppWindow,
  Bot,
  Brain,
  Briefcase,
  ChartColumn,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Headset,
  Layers,
  Lock,
  Monitor,
  Plug,
  Rocket,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/** Maps the icon names admins can pick (ICON_NAMES in schemas.ts) to components. */
export const ICONS: Record<string, LucideIcon> = {
  brain: Brain,
  code: Code2,
  workflow: Workflow,
  app: AppWindow,
  "shield-check": ShieldCheck,
  cloud: Cloud,
  briefcase: Briefcase,
  users: Users,
  rocket: Rocket,
  headset: Headset,
  bot: Bot,
  globe: Globe,
  smartphone: Smartphone,
  monitor: Monitor,
  database: Database,
  plug: Plug,
  lock: Lock,
  chart: ChartColumn,
  layers: Layers,
  sparkles: Sparkles,
  cpu: Cpu,
  settings: Settings,
};

export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
