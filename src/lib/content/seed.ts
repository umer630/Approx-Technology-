import type { HomepageSettings, PricingSettings, SiteSettings } from "./schemas";

/**
 * Initial content written to an empty database the first time the site runs.
 * After that, everything here is managed from /admin — edit content there, not in this file.
 *
 * Fixed IDs keep relations (slides -> products, videos -> products) intact across both stores.
 */

export const SEED_IDS = {
  approxAi: "6f1f7d3e-0c55-4b7a-9a0e-1a2b3c4d5e01",
  aevora: "6f1f7d3e-0c55-4b7a-9a0e-1a2b3c4d5e02",
  smartFood: "6f1f7d3e-0c55-4b7a-9a0e-1a2b3c4d5e03",
};

const productBase = { status: "published" as const, showOnHomepage: true, logo: "", image: "", screenshots: [], video: "", url: "" };

export const seedProducts = [
  {
    id: SEED_IDS.approxAi,
    ...productBase,
    name: "Approx AI",
    slug: "approx-ai",
    shortName: "Approx AI",
    tagline: "Your intelligent assistant for everyday business work",
    description:
      "Approx AI is an AI-powered productivity and work platform developed by Approx Technology. It helps teams write, research, plan and get answers faster through a clean conversational assistant.",
    longDescription:
      "Approx AI brings an intelligent assistant into the daily flow of work. Teams can ask questions in plain language, draft documents and messages, summarise long content, plan tasks and turn ideas into structured output.\n\nIt is designed by Approx Technology as a business-focused AI workspace: simple enough for anyone on the team to use, and adaptable to the way each organisation works.",
    features: [
      "Conversational AI assistant",
      "Drafting, rewriting and summarising",
      "Research and question answering",
      "Task planning and productivity tools",
      "Clean, distraction-free interface",
    ],
    benefits: ["Less time on repetitive writing", "Faster answers for the whole team", "One assistant for many daily tasks"],
    statusLabel: "Product by Approx Technology",
    visual: "approx-ai" as const,
    ctaLabel: "Explore Approx AI",
    displayOrder: 1,
    featured: true,
  },
  {
    id: SEED_IDS.aevora,
    ...productBase,
    name: "Aevora",
    slug: "aevora",
    shortName: "Aevora",
    tagline: "An AI-powered workplace ecosystem for modern businesses",
    description:
      "Aevora is an AI office and workplace ecosystem. It brings AI workers, business operations, automation and company management together in one intelligent digital workplace.",
    longDescription:
      "Aevora reimagines the office as an intelligent ecosystem. Businesses can organise AI workers alongside their people, assign them roles, automate recurring operations and keep an overview of the whole company from one place.\n\nFrom hiring and workforce planning to day-to-day operations, Aevora is built to help organisations scale their work with AI.",
    features: [
      "AI workforce: AI employees with defined roles",
      "Business operations in one workspace",
      "Workflow and task automation",
      "Company and team management",
      "Hiring and workforce capabilities",
    ],
    benefits: ["Scale work without scaling complexity", "Clear overview of operations", "Automation where it matters"],
    statusLabel: "Product by Approx Technology",
    visual: "aevora" as const,
    ctaLabel: "Explore Aevora",
    displayOrder: 2,
    featured: true,
  },
  {
    id: SEED_IDS.smartFood,
    ...productBase,
    name: "Smart Food",
    slug: "smart-food",
    shortName: "Smart Food",
    tagline: "A smarter way to discover, order and manage food",
    description:
      "Smart Food is Approx Technology's food technology application. It makes discovering, ordering and managing food simple through a modern, intelligent mobile experience.",
    longDescription:
      "Smart Food brings intelligence to everyday food experiences. Customers can discover dishes, browse menus and place orders quickly, while food businesses get simple tools to manage their menu and orders.\n\nThe experience is designed mobile-first, with clean cards, clear information and easy ordering.",
    features: [
      "Smart food discovery",
      "Easy ordering experience",
      "Menu and order management",
      "Clean, mobile-first interface",
      "Intelligent recommendations",
    ],
    benefits: ["Faster ordering for customers", "Simpler management for food businesses", "A modern, branded experience"],
    statusLabel: "Product by Approx Technology",
    visual: "smart-food" as const,
    ctaLabel: "Explore Smart Food",
    displayOrder: 3,
    featured: true,
  },
];

export const seedHeroSlides = [
  {
    id: "7a2b0000-0000-4000-8000-000000000001",
    title: "Approx AI",
    subtitle: "Intelligent work, powered by AI",
    description:
      "A business AI assistant that helps your team write, research, plan and get more done, all from one clean, modern interface.",
    productId: SEED_IDS.approxAi,
    image: "",
    video: "",
    visual: "product" as const,
    ctaText: "Explore Product",
    ctaUrl: "/products/approx-ai",
    secondaryCtaText: "Build Your Solution",
    secondaryCtaUrl: "#builder",
    features: ["AI assistant", "Productivity", "Business AI"],
    displayOrder: 1,
    active: true,
  },
  {
    id: "7a2b0000-0000-4000-8000-000000000002",
    title: "Aevora",
    subtitle: "The AI-powered office ecosystem",
    description:
      "Run business operations with an AI workforce. AI employees, automation and company management, together in one intelligent workplace.",
    productId: SEED_IDS.aevora,
    image: "",
    video: "",
    visual: "product" as const,
    ctaText: "Explore Product",
    ctaUrl: "/products/aevora",
    secondaryCtaText: "Build Your Solution",
    secondaryCtaUrl: "#builder",
    features: ["AI workforce", "Automation", "Company management"],
    displayOrder: 2,
    active: true,
  },
  {
    id: "7a2b0000-0000-4000-8000-000000000003",
    title: "Smart Food",
    subtitle: "Intelligent food technology",
    description:
      "A modern food application for smart discovery, easy ordering and simple management, designed for today's customers and food businesses.",
    productId: SEED_IDS.smartFood,
    image: "",
    video: "",
    visual: "product" as const,
    ctaText: "Explore Product",
    ctaUrl: "/products/smart-food",
    secondaryCtaText: "Build Your Solution",
    secondaryCtaUrl: "#builder",
    features: ["Smart discovery", "Easy ordering", "Management"],
    displayOrder: 3,
    active: true,
  },
];

export const seedVideos = [
  {
    id: "8b3c0000-0000-4000-8000-000000000001",
    title: "Approx Technology product reel",
    description: "A short look at the Approx AI, Aevora and Smart Food interfaces. Replace this with your official promotional video from Admin → Videos.",
    url: "/videos/approx-showcase.mp4",
    poster: "/videos/approx-showcase-poster.jpg",
    productId: "",
    placement: "homepage" as const,
    autoplay: false,
    isPlaceholder: true,
    status: "published" as const,
    displayOrder: 1,
  },
];

const fac = (id: number, name: string, icon: string, description: string, features: string[]) => ({
  id: `9c4d0000-0000-4000-8000-${String(id).padStart(12, "0")}`,
  name,
  icon,
  image: "",
  description,
  features,
  displayOrder: id,
  active: true,
});

export const seedFacilities = [
  fac(1, "AI Development", "brain", "Design and development of AI assistants, models integration and intelligent features for your products.", ["AI assistants", "LLM integration", "Local & cloud AI"]),
  fac(2, "Software Development", "code", "Robust, maintainable software engineered around your business processes.", ["Web applications", "APIs & backends", "Clean architecture"]),
  fac(3, "AI Automation", "workflow", "Automate repetitive work with AI-driven workflows that connect your tools and data.", ["Document processing", "Smart workflows", "AI agents"]),
  fac(4, "Custom Application Development", "app", "Applications for web, Android, iOS and Windows built to your exact requirements.", ["Web", "Mobile", "Desktop"]),
  fac(5, "QA & Testing", "shield-check", "Quality assurance and testing at every stage so your software works when it matters.", ["Functional testing", "Regression testing", "Release checks"]),
  fac(6, "Cloud & Deployment", "cloud", "Reliable deployment, hosting setup and cloud configuration for your applications.", ["Deployment pipelines", "Cloud hosting", "Monitoring setup"]),
  fac(7, "Business Automation", "briefcase", "HRMS, CRM, inventory, finance and reporting systems that simplify operations.", ["HRMS & CRM", "Inventory & finance", "Reporting"]),
  fac(8, "AI Workforce Technology", "users", "Technology for AI workers that take on defined roles inside your organisation.", ["AI employees", "Role-based agents", "Human + AI teams"]),
  fac(9, "Product Development", "rocket", "From idea to launched product: planning, design, development and iteration.", ["Product planning", "UI/UX design", "MVP to scale"]),
  fac(10, "Technical Support", "headset", "Ongoing support, maintenance and improvements after launch.", ["Maintenance", "Updates", "Priority support"]),
];

const sol = (id: number, name: string, icon: string, description: string, features: string[]) => ({
  ...fac(id, name, icon, description, features),
  id: `ad5e0000-0000-4000-8000-${String(id).padStart(12, "0")}`,
});

export const seedSolutions = [
  sol(1, "AI Solutions", "sparkles", "AI assistants, analytics and intelligent features designed around your data and workflows.", ["AI assistants", "AI analytics", "Local or cloud AI"]),
  sol(2, "Business Automation", "workflow", "Systems that automate HR, sales, inventory, finance and reporting.", ["HRMS", "CRM", "Inventory & finance"]),
  sol(3, "Custom Web Applications", "globe", "Secure, scalable web applications and admin dashboards.", ["Web apps", "Portals", "Dashboards"]),
  sol(4, "Mobile Applications", "smartphone", "Android and iOS applications with modern, easy-to-use interfaces.", ["Android", "iOS", "Cross-platform"]),
  sol(5, "Desktop Applications", "monitor", "Windows applications for operations that need desktop power.", ["Windows apps", "Offline-capable", "Local AI"]),
  sol(6, "Enterprise Systems", "layers", "Integrated systems that connect departments, data and people.", ["Integrations", "Role-based access", "Reporting"]),
  sol(7, "AI Agents", "bot", "AI agents that complete multi-step tasks across your tools.", ["Task agents", "Tool integrations", "Human review"]),
  sol(8, "Custom Software", "code", "Anything else your business needs, scoped and built around your requirements.", ["Discovery", "Custom build", "Support"]),
];

const rule = (
  n: number,
  category: string,
  label: string,
  min: number,
  max: number,
  extra: Partial<{ description: string; multiplier: number; percent: number; active: boolean }> = {},
) => ({
  id: `be6f0000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  category,
  label,
  description: extra.description ?? "",
  min,
  max,
  multiplier: extra.multiplier ?? 1,
  percent: extra.percent ?? 0,
  active: extra.active ?? true,
  displayOrder: n,
});

/**
 * Sample starting prices (PKR). These are examples only — review and change them in
 * Admin → Packages & Pricing before launch.
 */
export const seedPricingRules = [
  rule(1, "base", "Discovery, setup & deployment", 60000, 100000, { description: "Requirement analysis, project setup and deployment" }),

  rule(10, "company_size", "1–10 people", 0, 0, { multiplier: 1 }),
  rule(11, "company_size", "11–50 people", 0, 0, { multiplier: 1.15 }),
  rule(12, "company_size", "51–250 people", 0, 0, { multiplier: 1.35 }),
  rule(13, "company_size", "250+ people", 0, 0, { multiplier: 1.6 }),

  rule(20, "platform", "Website", 60000, 150000),
  rule(21, "platform", "Web application", 200000, 500000),
  rule(22, "platform", "Android app", 180000, 400000),
  rule(23, "platform", "Windows application", 180000, 400000),
  rule(24, "platform", "iOS application", 200000, 450000),
  rule(25, "platform", "Admin dashboard", 100000, 250000),

  rule(30, "ai", "AI assistant", 120000, 300000),
  rule(31, "ai", "AI automation", 150000, 350000),
  rule(32, "ai", "AI agents", 250000, 600000),
  rule(33, "ai", "Local AI", 200000, 500000, { description: "AI that runs on your own hardware" }),
  rule(34, "ai", "Cloud AI", 100000, 250000),
  rule(35, "ai", "AI analytics", 150000, 350000),

  rule(40, "automation", "HRMS", 150000, 350000),
  rule(41, "automation", "CRM", 120000, 300000),
  rule(42, "automation", "Inventory", 120000, 300000),
  rule(43, "automation", "Finance", 150000, 350000),
  rule(44, "automation", "Workflow automation", 100000, 250000),
  rule(45, "automation", "Customer support", 80000, 200000),
  rule(46, "automation", "Reporting", 60000, 150000),

  rule(50, "integration", "Payment gateway", 40000, 100000),
  rule(51, "integration", "WhatsApp", 30000, 80000),
  rule(52, "integration", "Email", 15000, 40000),
  rule(53, "integration", "APIs", 40000, 120000),
  rule(54, "integration", "Third-party services", 40000, 120000),

  rule(60, "design", "Basic", 0, 0),
  rule(61, "design", "Professional", 50000, 120000),
  rule(62, "design", "Premium", 120000, 250000),
  rule(63, "design", "Fully Custom", 250000, 500000),

  rule(70, "maintenance", "No maintenance", 0, 0),
  rule(71, "maintenance", "Basic support", 30000, 60000, { description: "First 3 months" }),
  rule(72, "maintenance", "Priority support", 80000, 150000, { description: "First 3 months" }),
  rule(73, "maintenance", "Full managed service", 150000, 300000, { description: "First 3 months" }),

  rule(80, "discount", "Launch discount (example, disabled)", 0, 0, { percent: 10, active: false }),
];

export const seedPackages = [
  {
    id: "cf700000-0000-4000-8000-000000000001",
    name: "Starter",
    description: "A focused solution to get a business online or digitise one process.",
    priceMin: 150000,
    priceMax: 400000,
    recommendedFrom: 0,
    features: ["One platform", "Standard design", "Deployment", "Basic support option"],
    highlighted: false,
    active: true,
    displayOrder: 1,
  },
  {
    id: "cf700000-0000-4000-8000-000000000002",
    name: "Professional",
    description: "Multi-platform solutions with automation and AI features.",
    priceMin: 400000,
    priceMax: 1200000,
    recommendedFrom: 400000,
    features: ["Web + mobile", "Admin dashboard", "AI or automation features", "Professional design"],
    highlighted: true,
    active: true,
    displayOrder: 2,
  },
  {
    id: "cf700000-0000-4000-8000-000000000003",
    name: "Enterprise",
    description: "Integrated systems for growing organisations with advanced AI and automation.",
    priceMin: 1200000,
    priceMax: 3500000,
    recommendedFrom: 1200000,
    features: ["Multiple platforms", "Business automation suite", "AI agents & analytics", "Priority support"],
    highlighted: false,
    active: true,
    displayOrder: 3,
  },
  {
    id: "cf700000-0000-4000-8000-000000000004",
    name: "Fully Custom",
    description: "Large or specialised programmes scoped entirely around your organisation.",
    priceMin: 3500000,
    priceMax: 0,
    recommendedFrom: 3500000,
    features: ["Dedicated planning", "Custom architecture", "Full managed service", "Long-term partnership"],
    highlighted: false,
    active: true,
    displayOrder: 4,
  },
];

export const seedCaseStudies = [
  {
    id: "d0810000-0000-4000-8000-000000000001",
    name: "Sample project: Operations automation",
    slug: "sample-operations-automation",
    industry: "Placeholder: Retail & distribution",
    problem: "PLACEHOLDER: Describe the client's challenge here, for example manual inventory tracking across locations.",
    solution: "PLACEHOLDER: Describe what Approx Technology built, for example a web dashboard with automated stock alerts.",
    technologies: ["Web application", "Admin dashboard", "Automation"],
    description: "This is placeholder content showing how case studies appear. Replace or unpublish it in Admin → Case Studies.",
    images: [],
    video: "",
    results: "PLACEHOLDER: Add measurable results once confirmed with the client.",
    isPlaceholder: true,
    status: "published" as const,
    displayOrder: 1,
  },
  {
    id: "d0810000-0000-4000-8000-000000000002",
    name: "Sample project: AI customer assistant",
    slug: "sample-ai-customer-assistant",
    industry: "Placeholder: Services",
    problem: "PLACEHOLDER: e.g. A support team answering the same questions repeatedly.",
    solution: "PLACEHOLDER: e.g. An AI assistant trained on the company's own documentation, connected to WhatsApp.",
    technologies: ["AI assistant", "WhatsApp integration", "Cloud AI"],
    description: "This is placeholder content showing how case studies appear. Replace or unpublish it in Admin → Case Studies.",
    images: [],
    video: "",
    results: "PLACEHOLDER: Add measurable results once confirmed with the client.",
    isPlaceholder: true,
    status: "published" as const,
    displayOrder: 2,
  },
];

export const seedSiteSettings: SiteSettings = {
  companyName: "Approx Technology",
  tagline: "AI • Software • Automation • Custom Technology Solutions",
  description:
    "Approx Technology builds technology around each customer's actual requirements: AI, software, automation and custom applications, instead of forcing businesses into fixed products.",
  email: "",
  whatsapp: "",
  phone: "",
  address: "",
  footerText: "We understand your requirements and build the technology around you.",
  siteUrl: "",
  seoTitle: "Approx Technology | AI, Software & Automation Solutions",
  seoDescription:
    "Approx Technology builds AI, software, automation and custom technology solutions around your business requirements. Makers of Approx AI, Aevora and Smart Food.",
  ogImage: "",
  social: { linkedin: "", facebook: "", instagram: "", x: "", youtube: "", github: "" },
};

export const seedHomepageSettings: HomepageSettings = {
  sections: {
    hero: true,
    highlights: true,
    products: true,
    videos: true,
    facilities: true,
    solutions: true,
    process: true,
    why: true,
    technology: true,
    caseStudies: true,
    builder: true,
    cta: true,
    contact: true,
  },
  heroAutoplaySeconds: 7,
};

export const seedPricingSettings: PricingSettings = {
  currency: "PKR",
  roundTo: 5000,
  disclaimer:
    "This is an estimated starting range based on your selections, not a final or binding quotation. Approx Technology will confirm scope and pricing after understanding your requirements.",
  businessTypes: [
    "Retail / E-commerce",
    "Food & Restaurant",
    "Healthcare",
    "Education",
    "Manufacturing",
    "Logistics",
    "Real Estate",
    "Finance",
    "Professional Services",
    "Startup",
    "Government / NGO",
    "Other",
  ],
  budgetRanges: [
    "Under PKR 250,000",
    "PKR 250,000 – 750,000",
    "PKR 750,000 – 2,000,000",
    "PKR 2,000,000 – 5,000,000",
    "Above PKR 5,000,000",
    "Not sure yet",
  ],
};
