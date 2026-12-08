/**
 * Deterministic estimation engine. Pure functions only: the same code runs
 * in the browser (live preview) and on the server (authoritative result),
 * so the numbers a visitor sees are always the numbers Cynbit receives.
 */
import {
  BUDGETS,
  CASE_STUDIES,
  CASE_STUDY_BASE_URL,
  COMPLIANCE,
  INTEGRATIONS,
  LIFECYCLE,
  PRICING,
  SCALES,
  STARTING_POINTS,
  TIMELINES,
  findOption,
  getProjectType,
  type Feature,
} from "./catalog";
import type { BlueprintInput } from "./schema";

export type ComplexityTier = "Lean MVP" | "Standard" | "Advanced" | "Enterprise";
export type BudgetFit = "fits" | "stretch" | "below" | "above" | "unknown";

export type Phase = { id: string; label: string; weeks: number };
export type Role = { role: string; count: number };
export type CaseStudyMatch = { client: string; title: string; url: string };

export type Blueprint = {
  effortPersonWeeks: number;
  teamSize: number;
  weeks: { min: number; max: number };
  cost: { min: number; max: number; currency: "INR" };
  costUsd: { min: number; max: number };
  complexity: { score: number; tier: ComplexityTier };
  phases: Phase[];
  team: Role[];
  stack: string[];
  risks: string[];
  budgetFit: BudgetFit;
  /** When the budget is below the estimate: what to ship first and what to defer. */
  mvp: { keep: string[]; defer: string[]; cost: { min: number; max: number } } | null;
  caseStudies: CaseStudyMatch[];
};

const round = (n: number, step: number) => Math.round(n / step) * step;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function selectedFeatures(input: BlueprintInput): Feature[] {
  const type = getProjectType(input.projectType);
  if (!type) throw new Error(`Unknown project type ${input.projectType}`);
  return type.features.filter((f) => input.features.includes(f.id));
}

function selectedIntegrations(input: BlueprintInput): Feature[] {
  return INTEGRATIONS.filter((i) => input.integrations.includes(i.id));
}

/** Core effort model, in person-weeks. Exported for tests. */
export function computeEffort(input: BlueprintInput): number {
  const type = getProjectType(input.projectType)!;
  const scale = findOption(SCALES, input.scale);
  const compliance = findOption(COMPLIANCE, input.compliance);
  const start = findOption(STARTING_POINTS, input.startingPoint);

  const build =
    type.baseEffort +
    selectedFeatures(input).reduce((s, f) => s + f.effort, 0) +
    selectedIntegrations(input).reduce((s, f) => s + f.effort, 0);

  const adjusted = build * scale.multiplier * compliance.multiplier * start.multiplier;
  const design = input.design === "need" ? Math.max(2, adjusted * 0.15) : 0.5;

  return Math.round((adjusted + design + start.auditWeeks) * 10) / 10;
}

function teamSizeFor(effort: number, input: BlueprintInput): number {
  const timeline = findOption(TIMELINES, input.timeline);
  return clamp(Math.ceil(effort / 10) + timeline.teamDelta, PRICING.minTeam, PRICING.maxTeam);
}

function costRange(effort: number, input: BlueprintInput) {
  const timeline = findOption(TIMELINES, input.timeline);
  const point = effort * PRICING.ratePerPersonWeek * (1 + timeline.premium);
  return {
    min: round(point * PRICING.rangeLow, 10_000),
    max: round(point * PRICING.rangeHigh, 10_000),
  };
}

function complexityOf(effort: number): Blueprint["complexity"] {
  // ~80 person-weeks maps to the top of the scale.
  const score = clamp(Math.round((effort / 80) * 100), 1, 100);
  const tier: ComplexityTier =
    score < 25 ? "Lean MVP" : score < 50 ? "Standard" : score < 75 ? "Advanced" : "Enterprise";
  return { score, tier };
}

function phasesFor(totalWeeks: number, input: BlueprintInput): Phase[] {
  // Existing designs shrink the design phase; the time flows to implementation.
  const shares = LIFECYCLE.map((p) => ({ ...p, share: p.share as number }));
  if (input.design === "have") {
    const design = shares.find((p) => p.id === "design")!;
    const build = shares.find((p) => p.id === "build")!;
    build.share += design.share - 0.05;
    design.share = 0.05;
  }
  return shares.map((p) => ({
    id: p.id,
    label: p.label,
    weeks: Math.max(0.5, Math.round(totalWeeks * p.share * 2) / 2),
  }));
}

function teamFor(teamSize: number, input: BlueprintInput): Role[] {
  const tags = allTags(input);
  const roles: Role[] = [{ role: "Solution architect / project lead", count: 1 }];
  let remaining = teamSize - 1;
  const add = (role: string, when: boolean) => {
    if (when && remaining > 1) {
      roles.push({ role, count: 1 });
      remaining -= 1;
    }
  };
  add("UI/UX designer", input.design === "need");
  add("AI/ML engineer", tags.has("ai"));
  add("DevOps engineer", input.projectType === "cloud-modernization" || input.scale === "high");
  add("SEO & growth specialist", input.projectType === "growth-seo");
  add("QA engineer", teamSize >= 4 || input.compliance !== "none");
  roles.push({ role: input.projectType === "mobile-app" ? "Mobile engineer" : "Full-stack engineer", count: Math.max(1, remaining) });
  return roles;
}

function allTags(input: BlueprintInput): Set<string> {
  const type = getProjectType(input.projectType)!;
  const tags = new Set<string>(type.tags);
  for (const f of [...selectedFeatures(input), ...selectedIntegrations(input)]) f.tags?.forEach((t) => tags.add(t));
  if (input.compliance === "healthcare") tags.add("healthcare");
  if (input.compliance === "fintech") tags.add("fintech");
  if (input.scale === "high") tags.add("scale");
  if (input.startingPoint === "legacy") tags.add("legacy");
  return tags;
}

function stackFor(input: BlueprintInput): string[] {
  const type = getProjectType(input.projectType)!;
  const stack = new Set(type.baseStack);
  for (const f of [...selectedFeatures(input), ...selectedIntegrations(input)]) f.stack?.forEach((s) => stack.add(s));
  if (input.scale === "high") ["Redis", "CDN", "Load balancing"].forEach((s) => stack.add(s));
  return [...stack];
}

function risksFor(input: BlueprintInput, effort: number, fit: BudgetFit): string[] {
  const risks: string[] = [];
  const tags = allTags(input);
  if (input.compliance === "healthcare" || input.compliance === "fintech")
    risks.push("Regulated data: plan a security review and audit logging from day one.");
  if (input.compliance === "privacy") risks.push("Personal data: consent flows and DPDP-compliant data retention are needed.");
  if (input.startingPoint === "legacy" || tags.has("legacy"))
    risks.push("Legacy data migration: run a data-quality audit before the build starts.");
  if (input.timeline === "urgent" && effort > 25)
    risks.push("Urgent timeline on a large scope: lock the MVP scope early to avoid slipping.");
  if (tags.has("ai")) risks.push("AI quality: budget time for evaluation sets and prompt/guardrail tuning.");
  if (input.scale === "high") risks.push("High scale: load-test before launch and plan for horizontal scaling.");
  if (input.integrations.length >= 3) risks.push("Many integrations: third-party API limits and sandbox access can slow delivery.");
  if (fit === "below") risks.push("Budget is below the full estimate: start with the suggested MVP and phase the rest.");
  if (risks.length === 0) risks.push("Low risk profile: a good candidate for a fixed-scope engagement.");
  return risks;
}

function budgetFitFor(cost: { min: number; max: number }, budgetId: BlueprintInput["budget"]): BudgetFit {
  const budget = findOption(BUDGETS, budgetId);
  if (budgetId === "unsure") return "unknown";
  if (budget.max !== null && cost.min > budget.max) return "below";
  if (budget.max !== null && cost.max > budget.max) return "stretch";
  if (cost.max < budget.min) return "above";
  return "fits";
}

/**
 * When the budget is below the estimate, drop the most expensive features
 * one at a time until the estimate fits, and suggest them as phase two.
 */
function mvpFor(input: BlueprintInput): Blueprint["mvp"] {
  const budget = findOption(BUDGETS, input.budget);
  if (budget.max === null) return null;
  const byEffort = [...selectedFeatures(input)].sort((a, b) => b.effort - a.effort);
  const defer: Feature[] = [];
  let trial = input;
  while (byEffort.length > 0) {
    defer.push(byEffort.shift()!);
    trial = { ...input, features: byEffort.map((f) => f.id) };
    const cost = costRange(computeEffort(trial), trial);
    if (cost.min <= budget.max) {
      return { keep: byEffort.map((f) => f.label), defer: defer.map((f) => f.label), cost };
    }
  }
  // Even the bare core does not fit: show the core-only estimate.
  return { keep: [], defer: defer.map((f) => f.label), cost: costRange(computeEffort(trial), trial) };
}

function caseStudiesFor(input: BlueprintInput): CaseStudyMatch[] {
  const tags = allTags(input);
  return CASE_STUDIES.map((cs) => ({ cs, score: cs.tags.filter((t) => tags.has(t)).length }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ cs }) => ({ client: cs.client, title: cs.title, url: CASE_STUDY_BASE_URL + cs.slug }));
}

export function estimate(input: BlueprintInput): Blueprint {
  const effort = computeEffort(input);
  const teamSize = teamSizeFor(effort, input);
  const calendar = (effort / teamSize) * PRICING.parallelOverhead + 1;
  const weeks = {
    min: Math.max(2, Math.round(calendar * PRICING.rangeLow)),
    max: Math.max(3, Math.ceil(calendar * PRICING.rangeHigh)),
  };
  const cost = costRange(effort, input);
  const budgetFit = budgetFitFor(cost, input.budget);

  return {
    effortPersonWeeks: effort,
    teamSize,
    weeks,
    cost: { ...cost, currency: "INR" },
    costUsd: {
      min: round(cost.min / PRICING.inrPerUsd, 100),
      max: round(cost.max / PRICING.inrPerUsd, 100),
    },
    complexity: complexityOf(effort),
    phases: phasesFor((weeks.min + weeks.max) / 2, input),
    team: teamFor(teamSize, input),
    stack: stackFor(input),
    risks: risksFor(input, effort, budgetFit),
    budgetFit,
    mvp: budgetFit === "below" ? mvpFor(input) : null,
    caseStudies: caseStudiesFor(input),
  };
}
