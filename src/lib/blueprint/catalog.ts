/**
 * The scoping catalog: every question, option and effort weight the
 * estimator knows about. Effort is expressed in person-weeks (pw).
 *
 * All numbers are deliberately kept in this one file so the Cynbit team
 * can tune them without touching the estimation logic.
 */

export type Option<T extends string = string> = {
  id: T;
  label: string;
  hint?: string;
};

export type Feature = Option & {
  /** Effort in person-weeks. */
  effort: number;
  /** Technologies this feature adds to the recommended stack. */
  stack?: string[];
  /** Tags used to match relevant case studies and roles. */
  tags?: string[];
};

export type ProjectType = Option<ProjectTypeId> & {
  icon: string;
  baseEffort: number;
  baseStack: string[];
  tags: string[];
  features: Feature[];
};

export type ProjectTypeId =
  | "ai-automation"
  | "web-platform"
  | "mobile-app"
  | "saas-product"
  | "cloud-modernization"
  | "growth-seo";

export const PROJECT_TYPES: ProjectType[] = [
  {
    id: "ai-automation",
    label: "AI agents & automation",
    hint: "Assistants, voice agents, document and workflow automation",
    icon: "🤖",
    baseEffort: 6,
    baseStack: ["Python", "FastAPI", "LangChain", "PostgreSQL"],
    tags: ["ai"],
    features: [
      { id: "chat-agent", label: "Customer-facing chat assistant", effort: 4, stack: ["OpenAI / Claude API"], tags: ["ai"] },
      { id: "voice-agent", label: "AI voice agent for calls", effort: 6, stack: ["Twilio", "Speech-to-text"], tags: ["ai"] },
      { id: "doc-processing", label: "Document & data-entry automation (OCR + LLM)", effort: 5, stack: ["OCR pipeline"], tags: ["ai"] },
      { id: "workflow-automation", label: "Workflow automation across CRM, email & sheets", effort: 4, stack: ["n8n / custom workers"], tags: ["automation"] },
      { id: "rag-knowledge", label: "Q&A over company documents (RAG)", effort: 4, stack: ["Pinecone"], tags: ["ai"] },
      { id: "ops-dashboard", label: "Operations dashboard & reporting", effort: 3, stack: ["Next.js"], tags: ["dashboard"] },
    ],
  },
  {
    id: "web-platform",
    label: "Web application / portal",
    hint: "Customer portals, marketplaces, internal tools, e-commerce",
    icon: "🌐",
    baseEffort: 5,
    baseStack: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Tailwind"],
    tags: ["web"],
    features: [
      { id: "auth-roles", label: "User accounts & role-based access", effort: 2 },
      { id: "dashboard", label: "Analytics dashboard", effort: 3, tags: ["dashboard"] },
      { id: "payments", label: "Online payments & invoicing", effort: 3, stack: ["Razorpay / Stripe"], tags: ["payments"] },
      { id: "realtime", label: "Real-time updates & collaboration", effort: 4, stack: ["WebSockets", "Redis"], tags: ["realtime"] },
      { id: "search", label: "Advanced search & filtering", effort: 2 },
      { id: "admin-panel", label: "Admin panel / back-office", effort: 3 },
      { id: "cms", label: "Content management (blog, pages)", effort: 2, stack: ["Headless CMS"] },
      { id: "notifications", label: "Email / SMS / WhatsApp notifications", effort: 1.5 },
    ],
  },
  {
    id: "mobile-app",
    label: "Mobile app",
    hint: "Android & iOS apps with a backend",
    icon: "📱",
    baseEffort: 7,
    baseStack: ["React Native", "TypeScript", "Node.js", "PostgreSQL"],
    tags: ["mobile"],
    features: [
      { id: "auth-roles", label: "Sign-up, login & profiles", effort: 2 },
      { id: "offline", label: "Offline mode & sync", effort: 4, tags: ["realtime"] },
      { id: "push", label: "Push notifications", effort: 1.5, stack: ["Firebase Cloud Messaging"] },
      { id: "payments", label: "In-app payments", effort: 3, stack: ["Razorpay / Stripe"], tags: ["payments"] },
      { id: "maps", label: "Maps & location tracking", effort: 3, stack: ["Google Maps SDK"], tags: ["iot"] },
      { id: "chat", label: "In-app chat", effort: 4, stack: ["WebSockets"], tags: ["realtime"] },
      { id: "admin-panel", label: "Web admin panel", effort: 3, stack: ["Next.js"] },
      { id: "ar-camera", label: "Camera / AR experience", effort: 6, tags: ["ar"] },
    ],
  },
  {
    id: "saas-product",
    label: "SaaS product",
    hint: "Multi-tenant platforms with subscriptions",
    icon: "🧩",
    baseEffort: 8,
    baseStack: ["Next.js", "NestJS", "PostgreSQL", "Redis", "Docker"],
    tags: ["saas"],
    features: [
      { id: "multi-tenant", label: "Multi-tenant workspaces", effort: 5 },
      { id: "billing", label: "Subscription billing & plans", effort: 4, stack: ["Razorpay / Stripe Billing"], tags: ["payments"] },
      { id: "usage-analytics", label: "Usage analytics & reports", effort: 3, tags: ["dashboard"] },
      { id: "ai-features", label: "AI features inside the product", effort: 5, stack: ["OpenAI / Claude API", "Vector DB"], tags: ["ai"] },
      { id: "public-api", label: "Public API & webhooks", effort: 4, stack: ["OpenAPI"] },
      { id: "team-roles", label: "Teams, invites & permissions", effort: 2 },
      { id: "realtime", label: "Real-time collaboration", effort: 5, stack: ["WebSockets"], tags: ["realtime"] },
    ],
  },
  {
    id: "cloud-modernization",
    label: "Cloud & legacy modernization",
    hint: "Migrations, DevOps, scaling and reliability",
    icon: "☁️",
    baseEffort: 4,
    baseStack: ["AWS / Azure", "Docker", "Terraform", "CI/CD"],
    tags: ["cloud"],
    features: [
      { id: "legacy-migration", label: "Migrate a legacy system / ERP", effort: 8, tags: ["legacy"] },
      { id: "containerization", label: "Containerize & orchestrate services", effort: 3, stack: ["Kubernetes"] },
      { id: "ci-cd", label: "Automated CI/CD pipelines", effort: 2, stack: ["GitHub Actions"] },
      { id: "observability", label: "Monitoring, logging & alerting", effort: 2, stack: ["Grafana", "OpenTelemetry"] },
      { id: "zero-downtime", label: "Zero-downtime data migration", effort: 4, tags: ["legacy"] },
      { id: "security-hardening", label: "Security hardening & zero-trust", effort: 3 },
      { id: "cost-optimization", label: "Cloud cost optimization", effort: 2 },
    ],
  },
  {
    id: "growth-seo",
    label: "Digital growth & SEO",
    hint: "Technical SEO, landing pages, CRM and ads",
    icon: "📈",
    baseEffort: 3,
    baseStack: ["Next.js", "Google Analytics 4", "Search Console"],
    tags: ["marketing"],
    features: [
      { id: "technical-seo", label: "Technical SEO audit & fixes", effort: 3, tags: ["seo"] },
      { id: "landing-pages", label: "High-conversion landing pages", effort: 2 },
      { id: "crm-automation", label: "CRM & lead-nurture automation", effort: 3, stack: ["HubSpot / Zoho CRM"], tags: ["automation"] },
      { id: "performance-ads", label: "Google & Meta ads setup", effort: 2, tags: ["ads"] },
      { id: "content-engine", label: "Content & blog engine", effort: 3, stack: ["Headless CMS"], tags: ["seo"] },
      { id: "ai-marketing", label: "AI-driven campaign optimization", effort: 4, stack: ["OpenAI / Claude API"], tags: ["ai"] },
    ],
  },
];

export const INTEGRATIONS: Feature[] = [
  { id: "crm", label: "CRM (HubSpot, Zoho, Salesforce)", effort: 2 },
  { id: "erp", label: "ERP / accounting (Tally, SAP, Odoo)", effort: 4, tags: ["legacy"] },
  { id: "whatsapp", label: "WhatsApp Business API", effort: 1.5 },
  { id: "sso", label: "Single sign-on (Google, Microsoft)", effort: 2 },
  { id: "llm", label: "LLM provider (OpenAI, Claude, Gemini)", effort: 2, stack: ["OpenAI / Claude API"], tags: ["ai"] },
  { id: "third-party", label: "Other third-party APIs", effort: 2 },
];

export type ScaleId = "pilot" | "growth" | "high";
export const SCALES: (Option<ScaleId> & { multiplier: number })[] = [
  { id: "pilot", label: "Pilot", hint: "Under 1,000 users", multiplier: 1 },
  { id: "growth", label: "Growing", hint: "1,000 – 50,000 users", multiplier: 1.15 },
  { id: "high", label: "High scale", hint: "50,000+ users", multiplier: 1.35 },
];

export type ComplianceId = "none" | "privacy" | "healthcare" | "fintech";
export const COMPLIANCE: (Option<ComplianceId> & { multiplier: number })[] = [
  { id: "none", label: "No special requirements", multiplier: 1 },
  { id: "privacy", label: "Personal data (DPDP / GDPR)", multiplier: 1.1 },
  { id: "healthcare", label: "Health records", multiplier: 1.25 },
  { id: "fintech", label: "Payments / financial data", multiplier: 1.3 },
];

export type StartingPointId = "new" | "existing" | "legacy";
export const STARTING_POINTS: (Option<StartingPointId> & { multiplier: number; auditWeeks: number })[] = [
  { id: "new", label: "Starting from scratch", multiplier: 1, auditWeeks: 0 },
  { id: "existing", label: "Extending an existing product", multiplier: 0.9, auditWeeks: 1 },
  { id: "legacy", label: "Rebuilding a legacy system", multiplier: 1.2, auditWeeks: 1.5 },
];

export type DesignId = "need" | "have";
export const DESIGN_OPTIONS: Option<DesignId>[] = [
  { id: "need", label: "We need UI/UX design", hint: "Cynbit designs it" },
  { id: "have", label: "We already have designs", hint: "Figma or similar" },
];

export type TimelineId = "flexible" | "standard" | "urgent";
export const TIMELINES: (Option<TimelineId> & { teamDelta: number; premium: number })[] = [
  { id: "flexible", label: "Flexible", hint: "Leaner team, lower cost", teamDelta: -1, premium: -0.05 },
  { id: "standard", label: "Standard", hint: "Balanced pace", teamDelta: 0, premium: 0 },
  { id: "urgent", label: "Urgent", hint: "Larger team, faster delivery", teamDelta: 1, premium: 0.15 },
];

export type BudgetId = "under-3l" | "3-8l" | "8-20l" | "20l-plus" | "unsure";
export const BUDGETS: (Option<BudgetId> & { min: number; max: number | null })[] = [
  { id: "under-3l", label: "Under ₹3 lakh", min: 0, max: 300_000 },
  { id: "3-8l", label: "₹3 – 8 lakh", min: 300_000, max: 800_000 },
  { id: "8-20l", label: "₹8 – 20 lakh", min: 800_000, max: 2_000_000 },
  { id: "20l-plus", label: "₹20 lakh +", min: 2_000_000, max: null },
  { id: "unsure", label: "Not sure yet", min: 0, max: null },
];

/** Commercial assumptions — indicative only, tune before going live. */
export const PRICING = {
  /** Blended rate per person-week in INR. */
  ratePerPersonWeek: 55_000,
  /** Approximate INR per USD, used only for the secondary currency label. */
  inrPerUsd: 88,
  /** Spread of the estimate range around the point estimate. */
  rangeLow: 0.85,
  rangeHigh: 1.2,
  /** Coordination overhead when work is split across engineers. */
  parallelOverhead: 1.15,
  minTeam: 2,
  maxTeam: 7,
};

/** Cynbit's published case studies (cynbit.in/case-studies), tagged for matching. */
export const CASE_STUDIES = [
  { slug: "wizhealth-ai-diagnostic", client: "WizHealth", title: "AI diagnostic triage", tags: ["ai", "healthcare"] },
  { slug: "pragya-healths-remote-monitoring", client: "Pragya Healths", title: "IoT remote patient monitoring", tags: ["mobile", "iot", "healthcare"] },
  { slug: "wild-basil-supply-chain", client: "Wild Basil", title: "Supply-chain transparency platform", tags: ["web", "dashboard"] },
  { slug: "sofiasa-erp-modernization", client: "Sofiasa", title: "Legacy ERP modernization", tags: ["cloud", "legacy"] },
  { slug: "econtentprep-adaptive-learning", client: "EContentPrep", title: "AI adaptive learning pathways", tags: ["ai", "saas"] },
  { slug: "cloudy-tales-collaboration", client: "Cloudy Tales", title: "Real-time collaboration engine", tags: ["realtime", "saas", "cloud"] },
  { slug: "urban-wardrobe-ar-integration", client: "Urban Wardrobe", title: "AR virtual try-on", tags: ["mobile", "ar"] },
  { slug: "evento-ticketing-scalability", client: "Evento", title: "Real-time ticketing at scale", tags: ["web", "realtime", "payments", "scale"] },
  { slug: "marketing-addict-ai-optimization", client: "Marketing Addict", title: "AI campaign optimization", tags: ["marketing", "ai", "ads"] },
  { slug: "fashion-headless-commerce", client: "EliteVogue", title: "Headless commerce", tags: ["web", "payments"] },
  { slug: "retail-seo-growth", client: "TrendMart", title: "Hyper-local SEO growth", tags: ["marketing", "seo"] },
  { slug: "healthcare-cloud-migration", client: "CarePlus Health", title: "Zero-downtime health-data cloud migration", tags: ["cloud", "legacy", "healthcare"] },
  { slug: "fintech-payments-evolution", client: "GlobalPay", title: "Cross-border payments platform", tags: ["saas", "payments", "fintech"] },
] as const;

export const CASE_STUDY_BASE_URL = "https://cynbit.in/case-studies/";

/** Cynbit's six-stage delivery lifecycle (from cynbit.in), with share of the timeline. */
export const LIFECYCLE = [
  { id: "discovery", label: "Discovery & audit", share: 0.1 },
  { id: "blueprint", label: "Strategy & blueprinting", share: 0.1 },
  { id: "design", label: "High-fidelity design", share: 0.15 },
  { id: "build", label: "Technical implementation", share: 0.45 },
  { id: "qa", label: "Quality & integrity check", share: 0.12 },
  { id: "launch", label: "Deployment & evolution", share: 0.08 },
] as const;

export function getProjectType(id: string): ProjectType | undefined {
  return PROJECT_TYPES.find((t) => t.id === id);
}

export function findOption<T extends { id: string }>(list: readonly T[], id: string): T {
  const found = list.find((o) => o.id === id);
  if (!found) throw new Error(`Unknown option "${id}"`);
  return found;
}
