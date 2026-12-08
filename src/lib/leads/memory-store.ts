import { estimate } from "@/lib/blueprint/estimate";
import type { BlueprintInput, Contact, LeadStatus } from "@/lib/blueprint/schema";
import { scoreLead } from "./score";
import type { Lead, LeadStore } from "./types";

/**
 * In-memory store used when no DATABASE_URL is configured (local dev and
 * zero-config demos). Seeded with sample leads so the dashboard is never
 * empty. Data lives only as long as the server process.
 */
export class MemoryLeadStore implements LeadStore {
  readonly kind = "memory" as const;
  private leads = new Map<string, Lead>();

  constructor(seed = true) {
    if (seed) for (const lead of demoLeads()) this.leads.set(lead.id, lead);
  }

  async create(lead: Lead) {
    this.leads.set(lead.id, lead);
  }

  async get(id: string) {
    return this.leads.get(id) ?? null;
  }

  async list() {
    return [...this.leads.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async updateStatus(id: string, status: LeadStatus) {
    const lead = this.leads.get(id);
    if (!lead) return null;
    const updated = { ...lead, status };
    this.leads.set(id, updated);
    return updated;
  }
}

export function buildLead(
  input: BlueprintInput,
  contact: Contact,
  overrides: Partial<Pick<Lead, "id" | "createdAt" | "status">> = {},
): Lead {
  const blueprint = estimate(input);
  const { score, tier, breakdown } = scoreLead(input, contact, blueprint);
  return {
    id: overrides.id ?? crypto.randomUUID(),
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    status: overrides.status ?? "new",
    contact: {
      name: contact.name,
      email: contact.email,
      company: contact.company || undefined,
      phone: contact.phone || undefined,
      notes: contact.notes || undefined,
    },
    input,
    blueprint,
    score,
    tier,
    scoreBreakdown: breakdown,
  };
}

function demoLeads(): Lead[] {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  return [
    buildLead(
      {
        projectType: "saas-product",
        features: ["multi-tenant", "billing", "ai-features", "team-roles"],
        integrations: ["crm", "llm"],
        scale: "growth",
        compliance: "privacy",
        startingPoint: "new",
        design: "need",
        timeline: "urgent",
        budget: "20l-plus",
      },
      {
        name: "Priya Sharma (demo)",
        email: "priya@example-logistics.in",
        company: "Example Logistics",
        phone: "+91 90000 00001",
        notes: "Fleet-management SaaS for 40 transport partners, need an AI dispatch assistant before Q2.",
      },
      { id: "demo-saas", createdAt: hoursAgo(3) },
    ),
    buildLead(
      {
        projectType: "ai-automation",
        features: ["chat-agent", "doc-processing"],
        integrations: ["whatsapp"],
        scale: "pilot",
        compliance: "healthcare",
        startingPoint: "existing",
        design: "have",
        timeline: "standard",
        budget: "3-8l",
      },
      {
        name: "Arjun Mehta (demo)",
        email: "arjun.clinic@gmail.com",
        company: "City Care Clinic",
        notes: "Automate appointment booking on WhatsApp.",
      },
      { id: "demo-ai", createdAt: hoursAgo(26), status: "contacted" },
    ),
    buildLead(
      {
        projectType: "web-platform",
        features: ["auth-roles", "payments", "realtime", "admin-panel"],
        integrations: [],
        scale: "pilot",
        compliance: "none",
        startingPoint: "new",
        design: "need",
        timeline: "flexible",
        budget: "under-3l",
      },
      { name: "Neha Gupta (demo)", email: "neha.g@yahoo.com" },
      { id: "demo-web", createdAt: hoursAgo(50) },
    ),
  ];
}
