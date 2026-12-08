import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlueprintReport } from "@/components/blueprint/blueprint-report";
import { ReportActions } from "@/components/blueprint/report-actions";
import { getLeadStore } from "@/lib/leads/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project blueprint",
  robots: { index: false, follow: false },
};

/** Shareable read-only blueprint. Only the first name is shown, never contact details. */
export default async function SharedBlueprintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await getLeadStore().get(id);
  if (!lead) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 sm:px-6">
      <ReportActions id={lead.id} />
      <BlueprintReport input={lead.input} blueprint={lead.blueprint} greetingName={lead.contact.name.split(" ")[0]} />
      <p className="no-print text-sm text-muted">
        Want a blueprint for a different project?{" "}
        <Link href="/blueprint" className="font-semibold text-brand hover:underline">
          Build a new one
        </Link>
      </p>
    </div>
  );
}
