import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/dashboard";
import { isAdmin, isDemoMode } from "@/lib/auth";
import { getLeadStore } from "@/lib/leads/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sales dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const store = getLeadStore();
  const leads = await store.list();
  return <AdminDashboard initialLeads={leads} demoMode={isDemoMode()} storeKind={store.kind} />;
}
