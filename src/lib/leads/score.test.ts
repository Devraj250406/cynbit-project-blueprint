import { describe, expect, it } from "vitest";
import type { BlueprintInput } from "@/lib/blueprint/schema";
import { MemoryLeadStore, buildLead } from "./memory-store";
import { isBusinessEmail } from "./score";

const input: BlueprintInput = {
  projectType: "saas-product",
  features: ["multi-tenant", "billing"],
  integrations: ["crm"],
  scale: "growth",
  compliance: "none",
  startingPoint: "new",
  design: "need",
  timeline: "urgent",
  budget: "20l-plus",
};

describe("lead scoring", () => {
  it("detects free email providers", () => {
    expect(isBusinessEmail("ceo@acme.in")).toBe(true);
    expect(isBusinessEmail("someone@gmail.com")).toBe(false);
  });

  it("rates a funded, detailed, urgent business lead as hot", () => {
    const lead = buildLead(input, {
      name: "Asha",
      email: "asha@acme.in",
      company: "Acme",
      phone: "+91 90000 00000",
      notes: "We need a multi-tenant billing platform for 30 franchise outlets by March.",
    });
    expect(lead.tier).toBe("hot");
    expect(lead.score).toBe(lead.scoreBreakdown.reduce((s, b) => s + b.points, 0));
    expect(lead.score).toBeLessThanOrEqual(100);
  });

  it("rates an anonymous lead with a mismatched budget as cold", () => {
    const lead = buildLead(
      { ...input, budget: "under-3l", timeline: "flexible" },
      { name: "Sam", email: "sam@gmail.com" },
    );
    expect(lead.tier).toBe("cold");
  });
});

describe("MemoryLeadStore", () => {
  it("creates, lists newest first and updates status", async () => {
    const store = new MemoryLeadStore(false);
    const older = buildLead(input, { name: "A", email: "a@a.in" }, { createdAt: "2026-01-01T00:00:00.000Z" });
    const newer = buildLead(input, { name: "B", email: "b@b.in" }, { createdAt: "2026-02-01T00:00:00.000Z" });
    await store.create(older);
    await store.create(newer);
    expect((await store.list()).map((l) => l.contact.name)).toEqual(["B", "A"]);
    expect((await store.updateStatus(older.id, "qualified"))?.status).toBe("qualified");
    expect(await store.updateStatus("missing", "won")).toBeNull();
  });
});
