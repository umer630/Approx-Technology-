import {
  ICON_NAMES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  MESSAGE_STATUSES,
  PRICING_CATEGORIES,
  PRODUCT_VISUALS,
  PUBLISH_STATUSES,
  REQUEST_STATUSES,
  VIDEO_PLACEMENTS,
  type AdminCollection,
} from "@/lib/content/schemas";

/**
 * Declarative admin module definitions. The generic ResourceManager renders
 * list, search, filters, forms and actions from these — so adding a new module
 * (e.g. Blog, Careers, FAQs) is mostly a matter of adding a schema + an entry here.
 *
 * This file is shared with the browser: never put secrets here.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "money"
  | "select"
  | "boolean"
  | "list"
  | "image"
  | "images"
  | "video"
  | "url"
  | "icon"
  | "product"
  | "slug"
  | "email";

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  options?: readonly string[];
  optionLabels?: Record<string, string>;
  placeholder?: string;
  rows?: number;
  /** Takes the full form width. */
  wide?: boolean;
  /** Shown only when this returns true for the current form values. */
  showIf?: (values: Record<string, unknown>) => boolean;
};

export type ColumnType = "text" | "badge" | "bool" | "date" | "money" | "image" | "product" | "order" | "list";
export type ColumnDef = { key: string; label: string; type?: ColumnType; className?: string };

export type QuickAction = {
  label: string;
  patch: Record<string, unknown>;
  /** Only show for rows where this returns true. */
  when?: (row: Record<string, unknown>) => boolean;
  tone?: "default" | "primary" | "danger";
};

export type ModuleDef = {
  key: string;
  collection: AdminCollection;
  title: string;
  singular: string;
  description: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  searchFields: string[];
  filter?: { field: string; label: string; options: readonly string[]; labels?: Record<string, string> };
  sort: { field: string; dir: "asc" | "desc" };
  canCreate: boolean;
  /** Hard delete allowed. For submissions we prefer archiving. */
  canDelete: boolean;
  /** Status value used for soft-delete ("Archive"). */
  archiveValue?: { field: string; value: string };
  quickActions?: QuickAction[];
  /** Special read-only detail renderer. */
  detail?: "request" | "message";
  defaults: Record<string, unknown>;
  /** Field holding the publish status, for the publish toggle. */
  publishField?: string;
  orderField?: string;
  titleField: string;
};

export const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  published: "Published",
  unpublished: "Unpublished",
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  quoted: "Quoted",
  approved: "Approved",
  completed: "Completed",
  rejected: "Rejected",
  archived: "Archived",
  read: "Read",
  qualified: "Qualified",
  proposal_sent: "Proposal Sent",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

export const CATEGORY_LABELS: Record<string, string> = {
  base: "Base (always included)",
  company_size: "Company size (multiplier)",
  platform: "Platform",
  ai: "AI requirement",
  automation: "Business automation",
  integration: "Integration",
  design: "Design level",
  maintenance: "Maintenance",
  discount: "Discount (percent)",
};

const VISUAL_LABELS: Record<string, string> = {
  "approx-ai": "Approx AI interface mockup",
  aevora: "Aevora workspace mockup",
  "smart-food": "Smart Food app mockup",
  generic: "Generic product mockup",
  product: "Use the linked product's visual",
};

const publishField: FieldDef = {
  name: "status",
  label: "Publishing status",
  type: "select",
  options: PUBLISH_STATUSES,
  optionLabels: STATUS_LABELS,
  help: "Only Published items appear on the website.",
};
const orderField: FieldDef = { name: "displayOrder", label: "Display order", type: "number", help: "Lower numbers appear first." };
const activeField: FieldDef = { name: "active", label: "Active (visible on website)", type: "boolean" };

export const MODULES: ModuleDef[] = [
  {
    key: "products",
    collection: "products",
    title: "Products",
    singular: "Product",
    description: "Your products. Published products appear on the homepage and get their own page at /products/<slug>.",
    titleField: "name",
    fields: [
      { name: "name", label: "Product name", type: "text", required: true },
      { name: "shortName", label: "Short name", type: "text" },
      { name: "slug", label: "URL slug", type: "slug", help: "Leave empty to generate from the name. Used in /products/<slug>." },
      { name: "tagline", label: "Tagline", type: "text", wide: true },
      { name: "description", label: "Short description", type: "textarea", rows: 3, wide: true },
      { name: "longDescription", label: "Long description", type: "textarea", rows: 7, wide: true, help: "Shown on the product page. Separate paragraphs with a blank line." },
      { name: "features", label: "Features", type: "list", wide: true, help: "One feature per line." },
      { name: "benefits", label: "Benefits", type: "list", wide: true, help: "One benefit per line." },
      { name: "image", label: "Product image", type: "image", help: "Optional. Without an image, the built-in interface mockup is shown." },
      { name: "logo", label: "Product logo", type: "image" },
      { name: "screenshots", label: "Screenshots", type: "images", wide: true },
      { name: "video", label: "Product video", type: "video", help: "MP4 URL, YouTube or Vimeo link." },
      { name: "url", label: "Product website URL", type: "url", help: "External link to the product, if available." },
      { name: "visual", label: "Built-in visual", type: "select", options: PRODUCT_VISUALS, optionLabels: VISUAL_LABELS },
      { name: "statusLabel", label: "Product status label", type: "text", placeholder: "e.g. Live, Beta, Coming soon" },
      { name: "ctaLabel", label: "Button text", type: "text", placeholder: "Explore <product>" },
      publishField,
      orderField,
      { name: "showOnHomepage", label: "Show on homepage", type: "boolean" },
      { name: "featured", label: "Featured product", type: "boolean" },
    ],
    columns: [
      { key: "image", label: "", type: "image" },
      { key: "name", label: "Product" },
      { key: "status", label: "Status", type: "badge" },
      { key: "showOnHomepage", label: "Homepage", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    searchFields: ["name", "tagline", "description"],
    filter: { field: "status", label: "Status", options: PUBLISH_STATUSES, labels: STATUS_LABELS },
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    archiveValue: { field: "status", value: "unpublished" },
    publishField: "status",
    orderField: "displayOrder",
    defaults: { status: "draft", showOnHomepage: true, featured: false, visual: "generic", displayOrder: 10, features: [], benefits: [], screenshots: [] },
  },
  {
    key: "hero-slides",
    collection: "hero_slides",
    title: "Hero Slides",
    singular: "Hero slide",
    description: "Slides in the homepage hero carousel. Active slides rotate in display order.",
    titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      { name: "productId", label: "Product", type: "product", help: "Optional. Slides linked to an unpublished product are hidden." },
      { name: "visual", label: "Visual", type: "select", options: ["product", ...PRODUCT_VISUALS], optionLabels: VISUAL_LABELS },
      { name: "image", label: "Image (overrides visual)", type: "image" },
      { name: "video", label: "Video (overrides image)", type: "video", help: "MP4 file plays muted in the hero." },
      { name: "features", label: "Feature chips", type: "list", help: "Up to 6, one per line." },
      { name: "ctaText", label: "Button text", type: "text" },
      { name: "ctaUrl", label: "Button link", type: "url", placeholder: "/products/approx-ai or #builder" },
      { name: "secondaryCtaText", label: "Secondary button text", type: "text" },
      { name: "secondaryCtaUrl", label: "Secondary button link", type: "url" },
      orderField,
      activeField,
    ],
    columns: [
      { key: "title", label: "Slide" },
      { key: "productId", label: "Product", type: "product" },
      { key: "active", label: "Active", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    searchFields: ["title", "subtitle"],
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    orderField: "displayOrder",
    defaults: { active: true, visual: "product", displayOrder: 10, features: [], ctaText: "Explore Product", secondaryCtaText: "Build Your Solution", secondaryCtaUrl: "#builder" },
  },
  {
    key: "videos",
    collection: "videos",
    title: "Videos",
    singular: "Video",
    description: "Video library. Homepage and promo videos appear in the video showcase; product videos on product pages.",
    titleField: "title",
    fields: [
      { name: "title", label: "Video title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      { name: "url", label: "Video", type: "video", required: true, wide: true, help: "Upload an MP4, or paste an MP4 / YouTube / Vimeo URL." },
      { name: "poster", label: "Thumbnail / poster", type: "image" },
      { name: "productId", label: "Related product", type: "product" },
      { name: "placement", label: "Where to show", type: "select", options: VIDEO_PLACEMENTS, optionLabels: { homepage: "Homepage showcase", product: "Product page", "case-study": "Case study", promo: "Promotional (homepage)" } },
      { name: "autoplay", label: "Autoplay muted when visible (MP4 only)", type: "boolean" },
      { name: "isPlaceholder", label: "Mark as placeholder", type: "boolean" },
      publishField,
      orderField,
    ],
    columns: [
      { key: "poster", label: "", type: "image" },
      { key: "title", label: "Video" },
      { key: "placement", label: "Placement" },
      { key: "status", label: "Status", type: "badge" },
      { key: "displayOrder", label: "Order", type: "order" },
    ],
    searchFields: ["title", "description"],
    filter: { field: "status", label: "Status", options: PUBLISH_STATUSES, labels: STATUS_LABELS },
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    archiveValue: { field: "status", value: "unpublished" },
    publishField: "status",
    orderField: "displayOrder",
    defaults: { status: "draft", placement: "homepage", displayOrder: 10, autoplay: false, isPlaceholder: false },
  },
  {
    key: "facilities",
    collection: "facilities",
    title: "Facilities",
    singular: "Facility",
    description: "Capabilities shown in the 'Our Facilities' section.",
    titleField: "name",
    fields: [
      { name: "name", label: "Facility name", type: "text", required: true },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      { name: "features", label: "Features (tags)", type: "list", wide: true },
      { name: "image", label: "Image (optional)", type: "image" },
      orderField,
      activeField,
    ],
    columns: [
      { key: "name", label: "Facility" },
      { key: "active", label: "Active", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
    ],
    searchFields: ["name", "description"],
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    orderField: "displayOrder",
    defaults: { active: true, icon: "sparkles", displayOrder: 20, features: [] },
  },
  {
    key: "solutions",
    collection: "solutions",
    title: "Solutions",
    singular: "Solution",
    description: "Solution categories shown in the 'Solutions' section.",
    titleField: "name",
    fields: [
      { name: "name", label: "Solution name", type: "text", required: true },
      { name: "icon", label: "Icon", type: "icon" },
      { name: "description", label: "Description", type: "textarea", rows: 3, wide: true },
      { name: "features", label: "Features (tags)", type: "list", wide: true },
      orderField,
      activeField,
    ],
    columns: [
      { key: "name", label: "Solution" },
      { key: "active", label: "Active", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
    ],
    searchFields: ["name", "description"],
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    orderField: "displayOrder",
    defaults: { active: true, icon: "sparkles", displayOrder: 20, features: [] },
  },
  {
    key: "packages",
    collection: "packages",
    title: "Packages",
    singular: "Package",
    description: "Package tiers. The builder recommends the highest tier whose 'Recommended from' is at or below the estimate.",
    titleField: "name",
    fields: [
      { name: "name", label: "Package name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", rows: 2, wide: true },
      { name: "priceMin", label: "Price from", type: "money" },
      { name: "priceMax", label: "Price up to (0 = open-ended)", type: "money" },
      { name: "recommendedFrom", label: "Recommend when estimate is at least", type: "money" },
      { name: "features", label: "Included features", type: "list", wide: true },
      { name: "highlighted", label: "Highlight this package", type: "boolean" },
      activeField,
      orderField,
    ],
    columns: [
      { key: "name", label: "Package" },
      { key: "priceMin", label: "From", type: "money" },
      { key: "recommendedFrom", label: "Recommended from", type: "money" },
      { key: "active", label: "Active", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
    ],
    searchFields: ["name"],
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    orderField: "displayOrder",
    defaults: { active: true, highlighted: false, displayOrder: 10, features: [], priceMin: 0, priceMax: 0, recommendedFrom: 0 },
  },
  {
    key: "pricing-rules",
    collection: "pricing_rules",
    title: "Pricing Rules",
    singular: "Pricing rule",
    description: "Every option in the Package Builder and its price. Changes apply to the website immediately.",
    titleField: "label",
    fields: [
      { name: "category", label: "Category", type: "select", options: PRICING_CATEGORIES, optionLabels: CATEGORY_LABELS, required: true },
      { name: "label", label: "Option label", type: "text", required: true },
      { name: "description", label: "Description (optional)", type: "text", wide: true },
      { name: "min", label: "Minimum price", type: "money", showIf: (v) => !["company_size", "discount"].includes(String(v.category)) },
      { name: "max", label: "Maximum price", type: "money", showIf: (v) => !["company_size", "discount"].includes(String(v.category)) },
      { name: "multiplier", label: "Multiplier (e.g. 1.15 = +15%)", type: "number", showIf: (v) => v.category === "company_size" },
      { name: "percent", label: "Discount percent", type: "number", showIf: (v) => v.category === "discount" },
      activeField,
      orderField,
    ],
    columns: [
      { key: "label", label: "Option" },
      { key: "category", label: "Category", type: "badge" },
      { key: "min", label: "Min", type: "money" },
      { key: "max", label: "Max", type: "money" },
      { key: "active", label: "Active", type: "bool" },
    ],
    searchFields: ["label", "description"],
    filter: { field: "category", label: "Category", options: PRICING_CATEGORIES, labels: CATEGORY_LABELS },
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    orderField: "displayOrder",
    defaults: { category: "platform", active: true, min: 0, max: 0, multiplier: 1, percent: 0, displayOrder: 100 },
  },
  {
    key: "case-studies",
    collection: "case_studies",
    title: "Case Studies",
    singular: "Case study",
    description: "Projects shown in the showcase. Each has its own page at /case-studies/<slug>.",
    titleField: "name",
    fields: [
      { name: "name", label: "Project name", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "slug", help: "Leave empty to generate from the name." },
      { name: "industry", label: "Client / industry", type: "text" },
      { name: "description", label: "Summary", type: "textarea", rows: 3, wide: true },
      { name: "problem", label: "Problem", type: "textarea", rows: 4, wide: true },
      { name: "solution", label: "Solution", type: "textarea", rows: 4, wide: true },
      { name: "results", label: "Results", type: "textarea", rows: 3, wide: true },
      { name: "technologies", label: "Technologies", type: "list", wide: true },
      { name: "images", label: "Images / screenshots", type: "images", wide: true },
      { name: "video", label: "Video", type: "video" },
      { name: "isPlaceholder", label: "Placeholder content (labelled on site)", type: "boolean" },
      publishField,
      orderField,
    ],
    columns: [
      { key: "name", label: "Project" },
      { key: "industry", label: "Industry" },
      { key: "status", label: "Status", type: "badge" },
      { key: "isPlaceholder", label: "Placeholder", type: "bool" },
      { key: "displayOrder", label: "Order", type: "order" },
    ],
    searchFields: ["name", "industry", "description"],
    filter: { field: "status", label: "Status", options: PUBLISH_STATUSES, labels: STATUS_LABELS },
    sort: { field: "displayOrder", dir: "asc" },
    canCreate: true,
    canDelete: true,
    archiveValue: { field: "status", value: "unpublished" },
    publishField: "status",
    orderField: "displayOrder",
    defaults: { status: "draft", isPlaceholder: false, displayOrder: 10, technologies: [], images: [] },
  },
  {
    key: "requests",
    collection: "custom_requests",
    title: "Customer Requests",
    singular: "Package request",
    description: "Submissions from 'Build Your Custom Technology Package'. Estimates were calculated with pricing at the time of submission.",
    titleField: "name",
    fields: [
      { name: "status", label: "Status", type: "select", options: REQUEST_STATUSES, optionLabels: STATUS_LABELS },
      { name: "notes", label: "Internal notes", type: "textarea", rows: 5, wide: true },
    ],
    columns: [
      { key: "name", label: "Customer" },
      { key: "company", label: "Company" },
      { key: "estimate", label: "Estimate", type: "money" },
      { key: "budget", label: "Budget" },
      { key: "status", label: "Status", type: "badge" },
      { key: "createdAt", label: "Submitted", type: "date" },
    ],
    searchFields: ["name", "email", "company", "phone", "requirements", "businessType"],
    filter: { field: "status", label: "Status", options: REQUEST_STATUSES, labels: STATUS_LABELS },
    sort: { field: "createdAt", dir: "desc" },
    canCreate: false,
    canDelete: true,
    archiveValue: { field: "status", value: "archived" },
    quickActions: [
      { label: "Mark reviewing", patch: { status: "reviewing" }, when: (r) => r.status === "new" },
      { label: "Mark contacted", patch: { status: "contacted" }, when: (r) => r.status === "new" || r.status === "reviewing", tone: "primary" },
      { label: "Mark quoted", patch: { status: "quoted" }, when: (r) => r.status === "contacted" },
    ],
    detail: "request",
    defaults: {},
  },
  {
    key: "messages",
    collection: "contact_messages",
    title: "Contact Messages",
    singular: "Message",
    description: "Messages from the contact form.",
    titleField: "name",
    fields: [
      { name: "status", label: "Status", type: "select", options: MESSAGE_STATUSES, optionLabels: STATUS_LABELS },
      { name: "notes", label: "Internal notes", type: "textarea", rows: 5, wide: true },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "company", label: "Company" },
      { key: "status", label: "Status", type: "badge" },
      { key: "createdAt", label: "Received", type: "date" },
    ],
    searchFields: ["name", "email", "company", "phone", "message"],
    filter: { field: "status", label: "Status", options: MESSAGE_STATUSES, labels: STATUS_LABELS },
    sort: { field: "createdAt", dir: "desc" },
    canCreate: false,
    canDelete: true,
    archiveValue: { field: "status", value: "archived" },
    quickActions: [
      { label: "Mark as read", patch: { status: "read" }, when: (r) => r.status === "new" },
      { label: "Mark contacted", patch: { status: "contacted" }, when: (r) => r.status === "new" || r.status === "read", tone: "primary" },
    ],
    detail: "message",
    defaults: {},
  },
  {
    key: "leads",
    collection: "leads",
    title: "Leads",
    singular: "Lead",
    description: "Everyone who approached Approx Technology. Website submissions are added automatically; add others manually.",
    titleField: "name",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "company", label: "Company", type: "text" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone / WhatsApp", type: "text" },
      { name: "requirement", label: "Requirement", type: "textarea", rows: 4, wide: true },
      { name: "budget", label: "Budget", type: "text" },
      { name: "source", label: "Source", type: "select", options: LEAD_SOURCES },
      { name: "status", label: "Status", type: "select", options: LEAD_STATUSES, optionLabels: STATUS_LABELS },
      { name: "notes", label: "Internal notes", type: "textarea", rows: 5, wide: true },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "company", label: "Company" },
      { key: "source", label: "Source" },
      { key: "budget", label: "Budget" },
      { key: "status", label: "Status", type: "badge" },
      { key: "createdAt", label: "Date", type: "date" },
    ],
    searchFields: ["name", "company", "email", "phone", "requirement", "notes"],
    filter: { field: "status", label: "Status", options: LEAD_STATUSES, labels: STATUS_LABELS },
    sort: { field: "createdAt", dir: "desc" },
    canCreate: true,
    canDelete: true,
    defaults: { status: "new", source: "Other" },
  },
];

export const ICON_OPTIONS = ICON_NAMES;

export function getModule(key: string): ModuleDef | undefined {
  return MODULES.find((m) => m.key === key);
}

export function getModuleByCollection(collection: string): ModuleDef | undefined {
  return MODULES.find((m) => m.collection === collection);
}
