import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlueprintReport } from "@/components/blueprint/blueprint-report";
import { ReportActions } from "@/components/blueprint/report-actions";
import { readSharedReport } from "@/lib/blueprint/share";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project blueprint",
  robots: { index: false, follow: false },
};

/** Shareable read-only blueprint. Only the first name is shown, never contact details. */
export default async function SharedBlueprintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = readSharedReport(id);
  if (!report) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 sm:px-6">
      <ReportActions id={id} />
      <BlueprintReport input={report.input} blueprint={report.blueprint} greetingName={report.firstName} />
      <p className="no-print text-sm text-muted">
        Want a blueprint for a different project?{" "}
        <Link href="/blueprint" className="font-semibold text-brand hover:underline">
          Build a new one
        </Link>
      </p>
    </div>
  );
}
