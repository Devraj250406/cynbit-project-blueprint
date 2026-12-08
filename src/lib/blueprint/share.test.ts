import { describe, expect, it } from "vitest";
import { createShareId, readSharedReport } from "./share";
import type { BlueprintInput } from "./schema";

const input: BlueprintInput = {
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

describe("shareable reports", () => {
  it("round-trips validated scope and only the first name", () => {
    const id = createShareId(input, "Demo Smoke Test");
    const decoded = readSharedReport(id);

    expect(decoded?.input).toEqual(input);
    expect(decoded?.firstName).toBe("Demo");
    expect(decoded?.blueprint.weeks.min).toBeGreaterThan(0);
    expect(Buffer.from(id, "base64url").toString("utf8")).not.toContain("email");
    expect(Buffer.from(id, "base64url").toString("utf8")).not.toContain("Smoke Test");
  });

  it("rejects malformed or tampered report ids", () => {
    expect(readSharedReport("not a token")).toBeNull();
    expect(readSharedReport(Buffer.from(JSON.stringify({ version: 2, input, firstName: "Test" }), "utf8").toString("base64url"))).toBeNull();
    expect(readSharedReport(Buffer.from(JSON.stringify({ version: 1, input: { ...input, projectType: "invalid" }, firstName: "Test" }), "utf8").toString("base64url"))).toBeNull();
  });
});
