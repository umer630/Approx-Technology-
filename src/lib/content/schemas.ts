import { z } from "zod";

/**
 * Central content model for Approx Technology.
 *
 * Every admin-managed collection is described here once with Zod. The same
 * schemas validate admin API input, public form submissions and the seed data,
 * and the TypeScript types used across the app are inferred from them.
 *
 * To add a new module later (blog, careers, FAQs...), add a schema here,
 * register it in COLLECTION_SCHEMAS, add a table in supabase/schema.sql and a
 * module definition in src/lib/admin/modules.ts.
 */

// ---------------------------------------------------------------------------
// Primitive helpers
// ---------------------------------------------------------------------------

const text = (max = 200) => z.string().trim().max(max);
const optText = (max = 200) => text(max).default("");

/** A link/asset reference: empty, site-relative ("/x"), anchor ("#x") or http(s). Blocks javascript: etc. */
export const linkSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("#") || /^https?:\/\//i.test(v),
    "Must start with https://, / or #",
  )
  .refine((v) => !v.startsWith("//"), "Protocol-relative URLs are not allowed");

const link = () => linkSchema.default("");
const list = (maxItems = 30, itemMax = 300) => z.array(text(itemMax)).max(maxItems).default([]);
const linkList = (maxItems = 30) => z.array(linkSchema).max(maxItems).default([]);
const order = () => z.coerce.number().int().min(0).max(100000).default(0);
const money = () => z.coerce.number().min(0).max(1_000_000_000).default(0);
const flag = (def: boolean) => z.boolean().default(def);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

export const PUBLISH_STATUSES = ["draft", "published", "unpublished"] as const;
export const publishStatus = z.enum(PUBLISH_STATUSES).default("draft");

export const PRODUCT_VISUALS = ["approx-ai", "aevora", "smart-food", "generic"] as const;

export const ICON_NAMES = [
  "brain",
  "code",
  "workflow",
  "app",
  "shield-check",
  "cloud",
  "briefcase",
  "users",
  "rocket",
  "headset",
  "bot",
  "globe",
  "smartphone",
  "monitor",
  "database",
  "plug",
  "lock",
  "chart",
  "layers",
  "sparkles",
  "cpu",
  "settings",
] as const;
export const iconName = z.enum(ICON_NAMES).default("sparkles");

// ---------------------------------------------------------------------------
// Content collections
// ---------------------------------------------------------------------------

export const productSchema = z.object({
  name: text(120).min(1, "Name is required"),
  slug: slugSchema,
  shortName: optText(60),
  tagline: optText(200),
  description: optText(600),
  longDescription: optText(6000),
  logo: link(),
  image: link(),
  screenshots: linkList(20),
  video: link(),
  url: link(),
  features: list(20),
  benefits: list(20),
  statusLabel: optText(60),
  visual: z.enum(PRODUCT_VISUALS).default("generic"),
  ctaLabel: optText(60),
  status: publishStatus,
  displayOrder: order(),
  showOnHomepage: flag(true),
  featured: flag(false),
});

export const heroSlideSchema = z.object({
  title: text(120).min(1, "Title is required"),
  subtitle: optText(200),
  description: optText(600),
  productId: optText(64),
  image: link(),
  video: link(),
  visual: z.enum(["product", ...PRODUCT_VISUALS]).default("product"),
  ctaText: optText(60),
  ctaUrl: link(),
  secondaryCtaText: optText(60),
  secondaryCtaUrl: link(),
  features: list(6, 120),
  displayOrder: order(),
  active: flag(true),
});

export const VIDEO_PLACEMENTS = ["homepage", "product", "case-study", "promo"] as const;
export const videoSchema = z.object({
  title: text(160).min(1, "Title is required"),
  description: optText(600),
  url: link(),
  poster: link(),
  productId: optText(64),
  placement: z.enum(VIDEO_PLACEMENTS).default("homepage"),
  autoplay: flag(false),
  isPlaceholder: flag(false),
  status: publishStatus,
  displayOrder: order(),
});

export const facilitySchema = z.object({
  name: text(120).min(1, "Name is required"),
  icon: iconName,
  image: link(),
  description: optText(600),
  features: list(12, 160),
  displayOrder: order(),
  active: flag(true),
});

export const solutionSchema = facilitySchema;

export const packageSchema = z.object({
  name: text(120).min(1, "Name is required"),
  description: optText(600),
  priceMin: money(),
  priceMax: money(),
  recommendedFrom: money(),
  features: list(20, 160),
  highlighted: flag(false),
  active: flag(true),
  displayOrder: order(),
});

export const PRICING_CATEGORIES = [
  "base",
  "company_size",
  "platform",
  "ai",
  "automation",
  "integration",
  "design",
  "maintenance",
  "discount",
] as const;
export type PricingCategory = (typeof PRICING_CATEGORIES)[number];

export const pricingRuleSchema = z.object({
  category: z.enum(PRICING_CATEGORIES),
  label: text(120).min(1, "Label is required"),
  description: optText(300),
  min: money(),
  max: money(),
  multiplier: z.coerce.number().min(0.1).max(10).default(1),
  percent: z.coerce.number().min(0).max(90).default(0),
  active: flag(true),
  displayOrder: order(),
});

export const caseStudySchema = z.object({
  name: text(160).min(1, "Project name is required"),
  slug: slugSchema,
  industry: optText(120),
  problem: optText(2000),
  solution: optText(2000),
  technologies: list(20, 80),
  description: optText(4000),
  images: linkList(20),
  video: link(),
  results: optText(2000),
  isPlaceholder: flag(false),
  status: publishStatus,
  displayOrder: order(),
});

export const REQUEST_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "quoted",
  "approved",
  "completed",
  "rejected",
  "archived",
] as const;

export const MESSAGE_STATUSES = ["new", "read", "contacted", "archived"] as const;

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
] as const;

export const LEAD_SOURCES = [
  "Website - Package Builder",
  "Website - Contact Form",
  "Referral",
  "WhatsApp",
  "Phone",
  "Email",
  "Social media",
  "Event",
  "Other",
] as const;

/** Only status + notes are editable from the admin for submissions. */
export const customRequestAdminSchema = z.object({
  status: z.enum(REQUEST_STATUSES).default("new"),
  notes: optText(5000),
});

export const contactMessageAdminSchema = z.object({
  status: z.enum(MESSAGE_STATUSES).default("new"),
  notes: optText(5000),
});

export const leadSchema = z.object({
  name: text(120).min(1, "Name is required"),
  company: optText(160),
  email: z.union([z.literal(""), z.email().max(200)]).default(""),
  phone: optText(40),
  requirement: optText(3000),
  budget: optText(80),
  source: optText(80),
  sourceId: optText(64),
  status: z.enum(LEAD_STATUSES).default("new"),
  notes: optText(5000),
});

export const mediaSchema = z.object({
  name: text(200).min(1),
  url: linkSchema,
  type: z.enum(["image", "video", "other"]).default("image"),
  size: z.coerce.number().int().min(0).default(0),
  alt: optText(300),
  folder: optText(60),
});

// ---------------------------------------------------------------------------
// Public submissions
// ---------------------------------------------------------------------------

const phone = text(40).regex(/^[+()\-\s0-9]*$/, "Use digits, spaces, +, - or ()");

export const builderSelectionSchema = z.object({
  companySize: optText(64),
  platforms: z.array(text(64)).max(20).default([]),
  ai: z.array(text(64)).max(20).default([]),
  automation: z.array(text(64)).max(20).default([]),
  integrations: z.array(text(64)).max(20).default([]),
  design: optText(64),
  maintenance: optText(64),
});
export type BuilderSelection = z.infer<typeof builderSelectionSchema>;

export const customRequestInputSchema = z.object({
  name: text(120).min(2, "Please enter your name"),
  email: z.email("Please enter a valid email").max(200),
  phone: phone.min(7, "Please enter a phone/WhatsApp number"),
  company: optText(160),
  businessType: optText(120),
  users: z.coerce.number().int().min(0).max(10_000_000).default(0),
  budget: optText(80),
  requirements: optText(4000),
  selections: builderSelectionSchema,
  /** Honeypot: must stay empty. */
  website: z.string().max(0).optional().default(""),
});
export type CustomRequestInput = z.infer<typeof customRequestInputSchema>;

export const contactInputSchema = z.object({
  name: text(120).min(2, "Please enter your name"),
  email: z.email("Please enter a valid email").max(200),
  phone: z.union([z.literal(""), phone.min(7, "Phone number looks too short")]).default(""),
  company: optText(160),
  businessType: optText(120),
  requirement: optText(200),
  budget: optText(80),
  platform: optText(80),
  message: text(4000).min(10, "Please tell us a little more (10+ characters)"),
  website: z.string().max(0).optional().default(""),
});
export type ContactInput = z.infer<typeof contactInputSchema>;

// ---------------------------------------------------------------------------
// Settings (single documents)
// ---------------------------------------------------------------------------

export const siteSettingsSchema = z.object({
  companyName: text(120).min(1).default("Approx Technology"),
  tagline: optText(200),
  description: optText(1000),
  email: z.union([z.literal(""), z.email().max(200)]).default(""),
  whatsapp: optText(40),
  phone: optText(40),
  address: optText(300),
  footerText: optText(400),
  siteUrl: link(),
  seoTitle: optText(120),
  seoDescription: optText(300),
  ogImage: link(),
  social: z
    .object({
      linkedin: link(),
      facebook: link(),
      instagram: link(),
      x: link(),
      youtube: link(),
      github: link(),
    })
    .default({ linkedin: "", facebook: "", instagram: "", x: "", youtube: "", github: "" }),
});
export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const HOMEPAGE_SECTIONS = [
  "hero",
  "highlights",
  "products",
  "videos",
  "facilities",
  "solutions",
  "process",
  "why",
  "technology",
  "caseStudies",
  "builder",
  "cta",
  "contact",
] as const;
export type HomepageSection = (typeof HOMEPAGE_SECTIONS)[number];

export const homepageSettingsSchema = z.object({
  sections: z
    .record(z.string(), z.boolean())
    .default({})
    .transform((rec) => {
      const out = {} as Record<HomepageSection, boolean>;
      for (const key of HOMEPAGE_SECTIONS) out[key] = rec[key] ?? true;
      return out;
    }),
  heroAutoplaySeconds: z.coerce.number().int().min(3).max(60).default(7),
});
export type HomepageSettings = z.infer<typeof homepageSettingsSchema>;

export const pricingSettingsSchema = z.object({
  currency: text(8).min(1).default("PKR"),
  roundTo: z.coerce.number().int().min(1).max(1_000_000).default(5000),
  disclaimer: optText(600),
  businessTypes: list(40, 80),
  budgetRanges: list(20, 80),
});
export type PricingSettings = z.infer<typeof pricingSettingsSchema>;

export const SETTINGS_SCHEMAS = {
  site: siteSettingsSchema,
  homepage: homepageSettingsSchema,
  pricing: pricingSettingsSchema,
} as const;
export type SettingsKey = keyof typeof SETTINGS_SCHEMAS;

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

export type BaseRecord = { id: string; createdAt: string; updatedAt: string };

export type Product = z.infer<typeof productSchema> & BaseRecord;
export type HeroSlide = z.infer<typeof heroSlideSchema> & BaseRecord;
export type Video = z.infer<typeof videoSchema> & BaseRecord;
export type Facility = z.infer<typeof facilitySchema> & BaseRecord;
export type Solution = z.infer<typeof solutionSchema> & BaseRecord;
export type Package = z.infer<typeof packageSchema> & BaseRecord;
export type PricingRule = z.infer<typeof pricingRuleSchema> & BaseRecord;
export type CaseStudy = z.infer<typeof caseStudySchema> & BaseRecord;
export type Lead = z.infer<typeof leadSchema> & BaseRecord;
export type Media = z.infer<typeof mediaSchema> & BaseRecord;

export type EstimateLine = { ruleId: string; category: PricingCategory; label: string; min: number; max: number };
export type EstimateSnapshot = {
  min: number;
  max: number;
  currency: string;
  packageName: string;
  includes: string[];
  lines: EstimateLine[];
  multiplier: number;
  discountPercent: number;
};

export type CustomRequest = BaseRecord &
  Omit<CustomRequestInput, "website" | "selections"> & {
    selections: BuilderSelection;
    /** Human-readable labels of what was selected. */
    selectionLabels: Record<string, string[]>;
    estimate: EstimateSnapshot;
    status: (typeof REQUEST_STATUSES)[number];
    notes: string;
  };

export type ContactMessage = BaseRecord &
  Omit<ContactInput, "website"> & {
    status: (typeof MESSAGE_STATUSES)[number];
    notes: string;
  };

export type ActivityEntry = BaseRecord & { action: string; collection: string; label: string };

/** Admin-writable collections and their validation schema. */
export const COLLECTION_SCHEMAS = {
  products: productSchema,
  hero_slides: heroSlideSchema,
  videos: videoSchema,
  facilities: facilitySchema,
  solutions: solutionSchema,
  packages: packageSchema,
  pricing_rules: pricingRuleSchema,
  case_studies: caseStudySchema,
  custom_requests: customRequestAdminSchema,
  contact_messages: contactMessageAdminSchema,
  leads: leadSchema,
  media: mediaSchema,
} as const;
export type AdminCollection = keyof typeof COLLECTION_SCHEMAS;

export const ADMIN_COLLECTIONS = Object.keys(COLLECTION_SCHEMAS) as AdminCollection[];

/** Collections that can be created from the admin (submissions are created by visitors). */
export const CREATABLE_COLLECTIONS: AdminCollection[] = ADMIN_COLLECTIONS.filter(
  (c) => c !== "custom_requests" && c !== "contact_messages",
);

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
