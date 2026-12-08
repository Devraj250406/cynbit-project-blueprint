import { BUDGETS, TIMELINES, findOption, getProjectType } from "@/lib/blueprint/catalog";
import type { Blueprint, BudgetFit } from "@/lib/blueprint/estimate";
import { formatInr, formatRange, formatUsd } from "@/lib/blueprint/format";
import type { BlueprintInput } from "@/lib/blueprint/schema";

const FIT_COPY: Record<BudgetFit, { title: string; body: string; tone: string }> = {
  fits: { title: "Your budget fits this scope", body: "The full scope sits inside the range you selected.", tone: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  above: { title: "Comfortable budget", body: "There is room to add scope, polish or a longer support period.", tone: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  stretch: { title: "The upper end may stretch your budget", body: "A tighter scope or a flexible timeline keeps you safely inside it.", tone: "border-amber-200 bg-amber-50 text-amber-900" },
  below: { title: "The full scope is above your budget", body: "Start with a focused MVP and phase the rest. Suggested split below.", tone: "border-orange-200 bg-orange-50 text-orange-900" },
  unknown: { title: "No budget selected yet", body: "Use the range above as a starting point for the discovery call.", tone: "border-line bg-surface text-body" },
};

export function BlueprintReport({
  input,
  blueprint,
  greetingName,
}: {
  input: BlueprintInput;
  blueprint: Blueprint;
  greetingName?: string;
}) {
  const type = getProjectType(input.projectType);
  const fit = FIT_COPY[blueprint.budgetFit];
  const totalPhaseWeeks = blueprint.phases.reduce((s, p) => s + p.weeks, 0);

  return (
    <article className="space-y-5">
      <header className="print-card rounded-[var(--radius-card)] bg-brand p-7 text-white shadow-2xl shadow-brand/20 sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-wider text-white/70">
          {greetingName ? `${greetingName}, here is your project blueprint` : "Project blueprint"}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold !text-white sm:text-4xl">
          {type?.icon} {type?.label}
        </h1>
        <p className="mt-2 text-white/80">
          {blueprint.complexity.tier} complexity · {findOption(TIMELINES, input.timeline).label} timeline · budget{" "}
          {findOption(BUDGETS, input.budget).label.toLowerCase()}
        </p>
        <dl className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kpi label="Timeline" value={`${blueprint.weeks.min}–${blueprint.weeks.max} weeks`} />
          <Kpi
            label="Indicative investment"
            value={formatRange(blueprint.cost.min, blueprint.cost.max, formatInr)}
            sub={`≈ ${formatRange(blueprint.costUsd.min, blueprint.costUsd.max, formatUsd)}`}
          />
          <Kpi label="Core team" value={`${blueprint.teamSize} people`} />
          <Kpi label="Complexity score" value={`${blueprint.complexity.score}/100`} sub={blueprint.complexity.tier} />
        </dl>
      </header>

      <section className={`print-card rounded-[var(--radius-card)] border p-6 ${fit.tone}`}>
        <h2 className="text-lg font-bold !text-current">{fit.title}</h2>
        <p className="mt-1">{fit.body}</p>
        {blueprint.mvp && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/70 p-4">
              <h3 className="text-sm font-bold uppercase tracking-wide !text-current">Phase 1 · MVP</h3>
              <p className="mt-1 text-sm">
                Core platform{blueprint.mvp.keep.length ? ` + ${blueprint.mvp.keep.join(", ")}` : " only"}
              </p>
              <p className="mt-2 font-display text-xl font-extrabold">
                {formatRange(blueprint.mvp.cost.min, blueprint.mvp.cost.max, formatInr)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/70 p-4">
              <h3 className="text-sm font-bold uppercase tracking-wide !text-current">Phase 2 · later</h3>
              <p className="mt-1 text-sm">{blueprint.mvp.defer.join(", ")}</p>
            </div>
          </div>
        )}
      </section>

      <section className="print-card rounded-[var(--radius-card)] border border-line bg-white p-6 sm:p-7">
        <h2 className="text-xl font-bold">Delivery roadmap</h2>
        <p className="mt-1 text-sm text-muted">Mapped to Cynbit’s six-stage architectural lifecycle.</p>
        <ol className="mt-5 space-y-3">
          {blueprint.phases.map((p, i) => (
            <li key={p.id} className="grid grid-cols-[2rem_1fr] items-center gap-3 sm:grid-cols-[2rem_14rem_1fr]">
              <span className="font-display text-sm font-extrabold text-brand">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-semibold text-ink">
                {p.label} <span className="font-normal text-muted">· {p.weeks} wk</span>
              </span>
              <span className="col-span-2 h-2.5 overflow-hidden rounded-full bg-surface sm:col-span-1" aria-hidden>
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-brand to-azure"
                  style={{ width: `${Math.max(6, (p.weeks / totalPhaseWeeks) * 100)}%` }}
                />
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="print-card rounded-[var(--radius-card)] border border-line bg-white p-6">
          <h2 className="text-xl font-bold">Suggested team</h2>
          <ul className="mt-4 divide-y divide-line">
            {blueprint.team.map((r) => (
              <li key={r.role} className="flex justify-between py-2.5">
                <span>{r.role}</span>
                <span className="font-semibold text-ink">×{r.count}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="print-card rounded-[var(--radius-card)] border border-line bg-white p-6">
          <h2 className="text-xl font-bold">Recommended stack</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {blueprint.stack.map((s) => (
              <li key={s} className="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand">
                {s}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="print-card rounded-[var(--radius-card)] border border-line bg-white p-6">
        <h2 className="text-xl font-bold">Risks &amp; recommendations</h2>
        <ul className="mt-4 space-y-2.5">
          {blueprint.risks.map((r) => (
            <li key={r} className="flex gap-3">
              <span aria-hidden className="mt-1 size-2 shrink-0 rounded-full bg-azure" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </section>

      {blueprint.caseStudies.length > 0 && (
        <section className="print-card rounded-[var(--radius-card)] border border-line bg-white p-6">
          <h2 className="text-xl font-bold">Similar work by Cynbit</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {blueprint.caseStudies.map((cs) => (
              <a
                key={cs.url}
                href={cs.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-line p-4 transition hover:border-brand/40 hover:bg-brand-soft/40"
              >
                <span className="text-xs font-bold uppercase tracking-wide text-brand">{cs.client}</span>
                <span className="mt-1 block font-semibold text-ink group-hover:text-brand">{cs.title} →</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <p className="px-2 text-xs text-muted">
        Indicative estimate generated from your answers ({blueprint.effortPersonWeeks} person-weeks of effort). Final
        scope and pricing are confirmed after Cynbit’s discovery call.
      </p>
    </article>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-white/70">{label}</dt>
      <dd className="mt-1 font-display text-xl font-extrabold leading-tight sm:text-2xl">{value}</dd>
      {sub && <dd className="text-sm text-white/70">{sub}</dd>}
    </div>
  );
}
