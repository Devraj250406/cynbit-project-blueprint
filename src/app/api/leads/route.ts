import { NextResponse, after } from "next/server";
import { leadRequestSchema } from "@/lib/blueprint/schema";
import { createShareId } from "@/lib/blueprint/share";
import { isAdmin } from "@/lib/auth";
import { buildLead } from "@/lib/leads/memory-store";
import { notifyNewLead } from "@/lib/leads/notify";
import { getLeadStore } from "@/lib/leads/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Submit a blueprint request. The estimate is always recomputed server-side. */
export async function POST(request: Request) {
  if (!rateLimit(`lead:${clientIp(request.headers)}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) },
      { status: 422 },
    );
  }

  const { input, contact } = parsed.data;
  const lead = buildLead(input, contact);
  const shareId = createShareId(input, contact.name);

  // Honeypot filled in: pretend success, store nothing.
  if (contact.website) {
    return NextResponse.json({ id: shareId, blueprint: lead.blueprint, stored: false }, { status: 201 });
  }

  try {
    await getLeadStore().create(lead);
  } catch (err) {
    console.error("Failed to store lead", err);
    return NextResponse.json({ error: "We could not save your request. Please email opportunities@cynbit.in." }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  after(() => notifyNewLead(lead, origin));

  return NextResponse.json({ id: shareId, blueprint: lead.blueprint, stored: true }, { status: 201 });
}

/** Admin: list leads. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const leads = await getLeadStore().list();
  return NextResponse.json({ leads });
}
