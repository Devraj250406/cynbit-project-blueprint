import { isAdmin } from "@/lib/auth";
import { getProjectType } from "@/lib/blueprint/catalog";
import { getLeadStore } from "@/lib/leads/store";

/** Admin: download all leads as CSV for a CRM import. */
export async function GET() {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const leads = await getLeadStore().list();
  const header = [
    "created_at", "status", "tier", "score", "name", "email", "company", "phone",
    "project_type", "features", "budget", "timeline", "estimate_min_inr", "estimate_max_inr",
    "weeks_min", "weeks_max", "notes",
  ];
  const rows = leads.map((l) => [
    l.createdAt, l.status, l.tier, l.score, l.contact.name, l.contact.email, l.contact.company ?? "",
    l.contact.phone ?? "", getProjectType(l.input.projectType)?.label ?? l.input.projectType,
    l.input.features.join("; "), l.input.budget, l.input.timeline, l.blueprint.cost.min, l.blueprint.cost.max,
    l.blueprint.weeks.min, l.blueprint.weeks.max, l.contact.notes ?? "",
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="cynbit-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

function csvCell(value: unknown): string {
  let s = String(value ?? "");
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
