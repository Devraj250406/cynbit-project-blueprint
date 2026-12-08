import { NextResponse } from "next/server";
import { leadStatusSchema } from "@/lib/blueprint/schema";
import { isAdmin } from "@/lib/auth";
import { getLeadStore } from "@/lib/leads/store";

/** Admin: move a lead through the pipeline. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = leadStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 422 });
  const lead = await getLeadStore().updateStatus(id, parsed.data.status);
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ lead });
}
