import { describe, expect, it } from "vitest";
import { computeEffort, estimate } from "./estimate";
import { formatInr } from "./format";
import { blueprintInputSchema, type BlueprintInput } from "./schema";

const base: BlueprintInput = {
  projectType: "web-platform",
  features: ["auth-roles", "dashboard"],
  integrations: [],
  scale: "pilot",
  compliance: "none",
  startingPoint: "new",
  design: "need",
  timeline: "standard",
  budget: "unsure",
};

describe("computeEffort", () => {
  it("adds base, feature and design effort", () => {
    // base 5 + auth 2 + dashboard 3 = 10; design max(2, 1.5) = 2
    expect(computeEffort(base)).toBe(12);
  });

  it("grows with scale and compliance", () => {
    const bigger = computeEffort({ ...base, scale: "high", compliance: "fintech" });
    expect(bigger).toBeGreaterThan(computeEffort(base) * 1.5);
  });

  it("is cheaper when designs already exist", () => {
    expect(computeEffort({ ...base, design: "have" })).toBeLessThan(computeEffort(base));
  });
});

describe("estimate", () => {
  it("returns ordered, positive ranges", () => {
    const b = estimate(base);
    expect(b.weeks.min).toBeGreaterThan(0);
    expect(b.weeks.max).toBeGreaterThanOrEqual(b.weeks.min);
    expect(b.cost.max).toBeGreaterThan(b.cost.min);
    expect(b.costUsd.max).toBeGreaterThan(b.costUsd.min);
  });

  it("maps every lifecycle stage to a phase", () => {
    expect(estimate(base).phases.map((p) => p.id)).toEqual([
      "discovery",
      "blueprint",
      "design",
      "build",
      "qa",
      "launch",
    ]);
  });

  it("keeps the team within configured bounds", () => {
    const huge = estimate({
      ...base,
      projectType: "saas-product",
      features: ["multi-tenant", "billing", "usage-analytics", "ai-features", "public-api", "team-roles", "realtime"],
      integrations: ["crm", "erp", "sso", "llm"],
      scale: "high",
      compliance: "fintech",
      timeline: "urgent",
    });
    expect(huge.teamSize).toBeLessThanOrEqual(7);
    expect(huge.complexity.tier).toBe("Enterprise");
    expect(huge.team.reduce((s, r) => s + r.count, 0)).toBe(huge.teamSize);
  });

  it("charges a premium for urgent delivery", () => {
    const urgent = estimate({ ...base, timeline: "urgent" });
    expect(urgent.cost.min).toBeGreaterThan(estimate(base).cost.min);
  });

  it("flags a budget below the estimate and proposes a cheaper MVP", () => {
    const b = estimate({
      ...base,
      features: ["auth-roles", "dashboard", "payments", "realtime", "admin-panel"],
      budget: "under-3l",
    });
    expect(b.budgetFit).toBe("below");
    expect(b.mvp).not.toBeNull();
    expect(b.mvp!.defer.length).toBeGreaterThan(0);
    expect(b.mvp!.cost.min).toBeLessThan(b.cost.min);
  });

  it("reports a comfortable budget", () => {
    expect(estimate({ ...base, budget: "20l-plus" }).budgetFit).toBe("above");
  });

  it("recommends relevant Cynbit case studies", () => {
    const b = estimate({ ...base, projectType: "ai-automation", features: ["chat-agent"], compliance: "healthcare" });
    expect(b.caseStudies[0].client).toBe("WizHealth");
    expect(b.caseStudies[0].url).toMatch(/^https:\/\/cynbit\.in\/case-studies\//);
  });

  it("adds stack items from features and integrations without duplicates", () => {
    const b = estimate({ ...base, features: ["payments"], integrations: ["llm"] });
    expect(b.stack).toContain("Razorpay / Stripe");
    expect(b.stack).toContain("OpenAI / Claude API");
    expect(new Set(b.stack).size).toBe(b.stack.length);
  });
});

describe("blueprintInputSchema", () => {
  it("rejects features that belong to another project type", () => {
    const result = blueprintInputSchema.safeParse({ ...base, features: ["voice-agent"] });
    expect(result.success).toBe(false);
  });

  it("rejects unknown enum values", () => {
    expect(blueprintInputSchema.safeParse({ ...base, budget: "1-crore" }).success).toBe(false);
  });
});

describe("formatInr", () => {
  it("uses Indian units", () => {
    expect(formatInr(85_000)).toBe("₹85K");
    expect(formatInr(420_000)).toBe("₹4.2L");
    expect(formatInr(13_000_000)).toBe("₹1.3Cr");
  });
});
