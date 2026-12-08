import { z } from "zod";
import { estimate } from "./estimate";
import { blueprintInputSchema, type BlueprintInput } from "./schema";

const sharedReportSchema = z.object({
  version: z.literal(1),
  input: blueprintInputSchema,
  firstName: z.string().min(1).max(80),
});

/**
 * Build a self-contained report URL id. Only project scope and the first name
 * are included; contact details never go into the shareable URL.
 */
export function createShareId(input: BlueprintInput, fullName: string): string {
  const firstName = fullName.trim().split(/\s+/)[0] || "there";
  return Buffer.from(JSON.stringify({ version: 1, input, firstName }), "utf8").toString("base64url");
}

/** Decode and validate a shared report, recomputing all figures server-side. */
export function readSharedReport(id: string) {
  if (!id || id.length > 4096 || !/^[A-Za-z0-9_-]+$/.test(id)) return null;

  try {
    const parsed: unknown = JSON.parse(Buffer.from(id, "base64url").toString("utf8"));
    const result = sharedReportSchema.safeParse(parsed);
    if (!result.success) return null;

    return {
      input: result.data.input,
      firstName: result.data.firstName,
      blueprint: estimate(result.data.input),
    };
  } catch {
    return null;
  }
}
