import type { Blueprint } from "@/lib/blueprint/estimate";
import type { BlueprintInput, Contact } from "@/lib/blueprint/schema";

export type LeadTier = "hot" | "warm" | "cold";
export type ScoreBreakdown = { label: string; points: number; max: number }[];

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "yahoo.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
]);

export function isBusinessEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return domain.length > 0 && !FREE_EMAIL_DOMAINS.has(domain);
}

/**
 * Rule-based lead score (0–100) so the sales team can work the inbox
 * top-down. Every rule is visible in the breakdown shown in the dashboard.
 */
export function scoreLead(input: BlueprintInput, contact: Contact, blueprint: Blueprint) {
  const fitPoints: Record<Blueprint["budgetFit"], number> = {
    above: 30,
    fits: 30,
    stretch: 20,
    unknown: 10,
    below: 5,
  };
  const breakdown: ScoreBreakdown = [
    { label: "Budget fit", points: fitPoints[blueprint.budgetFit], max: 30 },
    {
      label: "Deal size",
      points: blueprint.cost.max >= 1_500_000 ? 20 : blueprint.cost.max >= 600_000 ? 14 : 8,
      max: 20,
    },
    { label: "Business email", points: isBusinessEmail(contact.email) ? 15 : 0, max: 15 },
    { label: "Company named", points: contact.company ? 10 : 0, max: 10 },
    { label: "Phone shared", points: contact.phone ? 5 : 0, max: 5 },
    { label: "Urgency", points: input.timeline === "urgent" ? 10 : input.timeline === "standard" ? 6 : 2, max: 10 },
    { label: "Detailed brief", points: (contact.notes?.length ?? 0) >= 40 ? 10 : contact.notes ? 4 : 0, max: 10 },
  ];
  const score = breakdown.reduce((s, b) => s + b.points, 0);
  const tier: LeadTier = score >= 70 ? "hot" : score >= 45 ? "warm" : "cold";
  return { score, tier, breakdown };
}
