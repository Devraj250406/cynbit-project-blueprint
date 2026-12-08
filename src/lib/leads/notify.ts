import "server-only";
import { formatInr, formatRange } from "@/lib/blueprint/format";
import { getProjectType } from "@/lib/blueprint/catalog";
import type { Lead } from "./types";

/**
 * Posts a short alert to a Slack/Discord-compatible incoming webhook
 * (LEAD_WEBHOOK_URL) so hot leads get a reply in minutes, not 24 hours.
 * Never throws: a failed alert must not lose the lead.
 */
export async function notifyNewLead(lead: Lead, origin: string): Promise<void> {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;
  const type = getProjectType(lead.input.projectType)?.label ?? lead.input.projectType;
  const text =
    `${lead.tier === "hot" ? "🔥" : "📥"} New ${lead.tier} lead (${lead.score}/100): ` +
    `${lead.contact.name}${lead.contact.company ? ` · ${lead.contact.company}` : ""}\n` +
    `${type} · ${formatRange(lead.blueprint.cost.min, lead.blueprint.cost.max, formatInr)} · ` +
    `${lead.blueprint.weeks.min}–${lead.blueprint.weeks.max} weeks\n${origin}/admin`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, content: text }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (err) {
    console.error("Lead webhook failed", err);
  }
}
