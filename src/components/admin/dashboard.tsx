"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BUDGETS, TIMELINES, findOption, getProjectType } from "@/lib/blueprint/catalog";
import { formatInr, formatRange } from "@/lib/blueprint/format";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/blueprint/schema";
import type { Lead } from "@/lib/leads/types";

const TIER_STYLE = {
  hot: "bg-orange-100 text-hot",
  warm: "bg-amber-100 text-warm",
  cold: "bg-slate-100 text-cold",
} as const;

type Sort = "score" | "newest";

export function AdminDashboard({
  initialLeads,
  demoMode,
  storeKind,
}: {
  initialLeads: Lead[];
  demoMode: boolean;
  storeKind: "postgres" | "memory";
}) {
  const router = useRouter();
  const [leads, setLeads] = useState(initialLeads);
  const [tier, setTier] = useState<"all" | Lead["tier"]>("all");
  const [status, setStatus] = useState<"all" | LeadStatus>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("score");
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const active = leads.filter((l) => l.status !== "lost");
    const pipeline = active.reduce((s, l) => s + (l.blueprint.cost.min + l.blueprint.cost.max) / 2, 0);
    return {
      total: leads.length,
      hot: leads.filter((l) => l.tier === "hot").length,
      fresh: leads.filter((l) => l.status === "new").length,
      pipeline,
      avg: leads.length ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0,
    };
  }, [leads]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => tier === "all" || l.tier === tier)
      .filter((l) => status === "all" || l.status === status)
      .filter(
        (l) =>
          !q ||
          [l.contact.name, l.contact.email, l.contact.company, getProjectType(l.input.projectType)?.label]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(q)),
      )
      .sort((a, b) => (sort === "score" ? b.score - a.score : b.createdAt.localeCompare(a.createdAt)));
  }, [leads, tier, status, query, sort]);

  async function changeStatus(id: string, next: LeadStatus) {
    const previous = leads;
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status: next } : l)));
    setError(null);
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) {
      setLeads(previous);
      setError("Could not update the status. Please try again.");
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {demoMode && (
        <p className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Demo mode:</strong> the dashboard is open because <code>ADMIN_PASSWORD</code> is not set. Leads
          marked “(demo)” are sample data.
          {storeKind === "memory" && " Storage is in-memory; set DATABASE_URL for persistence."}
        </p>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Blueprint leads</h1>
          <p className="mt-1 text-muted">
            Structured, scored inquiries from the Project Blueprint flow ·{" "}
            <span className="font-semibold">{storeKind === "postgres" ? "Postgres" : "In-memory"} store</span>
          </p>
        </div>
        <div className="flex gap-2">
          {/* A file download from an API route, not a page navigation. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/api/leads/export" className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-brand hover:border-brand/40">
            Export CSV
          </a>
          {!demoMode && (
            <button type="button" onClick={logout} className="rounded-full px-4 py-2.5 text-sm font-semibold text-muted hover:bg-surface">
              Sign out
            </button>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total leads" value={String(stats.total)} sub={`${stats.fresh} awaiting first contact`} />
        <Stat label="Hot leads" value={String(stats.hot)} sub="Score 70+" accent />
        <Stat label="Open pipeline" value={formatInr(stats.pipeline)} sub="Midpoint of estimates" />
        <Stat label="Average score" value={`${stats.avg}/100`} sub="Lead quality" />
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <label className="sr-only" htmlFor="lead-search">
          Search leads
        </label>
        <input
          id="lead-search"
          type="search"
          placeholder="Search name, email, company…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-brand sm:max-w-xs"
        />
        <Select label="Tier" value={tier} onChange={(v) => setTier(v as typeof tier)} options={["all", "hot", "warm", "cold"]} />
        <Select label="Status" value={status} onChange={(v) => setStatus(v as typeof status)} options={["all", ...LEAD_STATUSES]} />
        <Select label="Sort" value={sort} onChange={(v) => setSort(v as Sort)} options={["score", "newest"]} />
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm font-semibold text-red-800">
          {error}
        </p>
      )}

      <ul className="mt-5 space-y-3">
        {visible.length === 0 && (
          <li className="rounded-[var(--radius-card)] border border-dashed border-line bg-white p-10 text-center text-muted">
            No leads match these filters.{" "}
            <Link href="/blueprint" className="font-semibold text-brand hover:underline">
              Create one
            </Link>
          </li>
        )}
        {visible.map((l) => {
          const type = getProjectType(l.input.projectType);
          const expanded = open === l.id;
          return (
            <li key={l.id} className="overflow-hidden rounded-[24px] border border-line bg-white">
              <div className="grid items-center gap-3 p-4 sm:grid-cols-[4.5rem_1fr_auto] sm:p-5">
                <div className={`flex w-fit items-center gap-2 rounded-2xl px-3 py-2 sm:flex-col sm:gap-0 ${TIER_STYLE[l.tier]}`}>
                  <span className="font-display text-xl font-extrabold leading-none">{l.score}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wide">{l.tier}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : l.id)}
                  aria-expanded={expanded}
                  className="min-w-0 text-left"
                >
                  <span className="block truncate font-semibold text-ink">
                    {l.contact.name}
                    {l.contact.company && <span className="font-normal text-muted"> · {l.contact.company}</span>}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {type?.icon} {type?.label} · {formatRange(l.blueprint.cost.min, l.blueprint.cost.max, formatInr)} ·{" "}
                    {l.blueprint.weeks.min}–{l.blueprint.weeks.max} wk · {timeAgo(l.createdAt)}
                  </span>
                </button>
                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`status-${l.id}`}>
                    Status for {l.contact.name}
                  </label>
                  <select
                    id={`status-${l.id}`}
                    value={l.status}
                    onChange={(e) => changeStatus(l.id, e.target.value as LeadStatus)}
                    className="rounded-full border border-line bg-surface px-3 py-2 text-sm font-semibold capitalize text-ink"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setOpen(expanded ? null : l.id)}
                    aria-label={expanded ? "Hide details" : "Show details"}
                    className="grid size-9 place-items-center rounded-full hover:bg-surface"
                  >
                    <span aria-hidden className={`transition ${expanded ? "rotate-180" : ""}`}>
                      ▾
                    </span>
                  </button>
                </div>
              </div>
              {expanded && <LeadDetails lead={l} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LeadDetails({ lead }: { lead: Lead }) {
  const type = getProjectType(lead.input.projectType);
  const features = type?.features.filter((f) => lead.input.features.includes(f.id)).map((f) => f.label) ?? [];
  return (
    <div className="grid gap-5 border-t border-line bg-canvas p-5 md:grid-cols-3">
      <div className="space-y-1 text-sm">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Contact</h3>
        <p>
          <a className="font-semibold text-brand hover:underline" href={`mailto:${lead.contact.email}`}>
            {lead.contact.email}
          </a>
        </p>
        {lead.contact.phone && (
          <p>
            <a className="hover:underline" href={`tel:${lead.contact.phone.replace(/[^\d+]/g, "")}`}>
              {lead.contact.phone}
            </a>
          </p>
        )}
        {lead.contact.notes && <p className="mt-2 rounded-xl bg-white p-3 text-body">“{lead.contact.notes}”</p>}
        <p className="pt-2">
          <Link href={`/blueprint/${lead.id}`} target="_blank" className="font-semibold text-brand hover:underline">
            Open client-facing blueprint ↗
          </Link>
        </p>
      </div>
      <div className="space-y-1 text-sm">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Scope</h3>
        <p>
          <span className="text-muted">Features:</span> {features.join(", ") || "Core only"}
        </p>
        <p>
          <span className="text-muted">Integrations:</span> {lead.input.integrations.join(", ") || "None"}
        </p>
        <p>
          <span className="text-muted">Budget:</span> {findOption(BUDGETS, lead.input.budget).label} ·{" "}
          <span className="font-semibold">{lead.blueprint.budgetFit}</span>
        </p>
        <p>
          <span className="text-muted">Timeline:</span> {findOption(TIMELINES, lead.input.timeline).label}
        </p>
        <p>
          <span className="text-muted">Complexity:</span> {lead.blueprint.complexity.tier} ({lead.blueprint.effortPersonWeeks} person-weeks)
        </p>
      </div>
      <div className="text-sm">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Why this score</h3>
        <ul className="space-y-1.5">
          {lead.scoreBreakdown.map((b) => (
            <li key={b.label} className="grid grid-cols-[1fr_auto] items-center gap-2">
              <span>{b.label}</span>
              <span className="font-semibold tabular-nums text-ink">
                {b.points}/{b.max}
              </span>
              <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden>
                <span className="block h-full rounded-full bg-brand" style={{ width: `${(b.points / b.max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-[24px] p-4 ${accent ? "bg-brand text-white" : "border border-line bg-white"}`}>
      <dt className={`text-xs font-bold uppercase tracking-wide ${accent ? "text-white/70" : "text-muted"}`}>{label}</dt>
      <dd className={`mt-1 font-display text-2xl font-extrabold ${accent ? "" : "text-ink"}`}>{value}</dd>
      <dd className={`text-xs ${accent ? "text-white/70" : "text-muted"}`}>{sub}</dd>
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly string[] }) {
  const id = `filter-${label.toLowerCase()}`;
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-line bg-white pl-3.5 text-sm">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="rounded-full bg-transparent py-2.5 pr-3 font-semibold capitalize text-ink outline-none">
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </span>
  );
}

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
