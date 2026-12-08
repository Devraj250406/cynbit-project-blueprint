"use client";

import type { Blueprint } from "@/lib/blueprint/estimate";

/**
 * Sidebar that recalculates on every answer. Timeline, team and complexity
 * are shown live; the budget range unlocks with the full blueprint, which
 * is the value exchange that turns a visitor into a qualified lead.
 */
export function LivePreview({ blueprint, typeLabel }: { blueprint: Blueprint | null; typeLabel?: string }) {
  return (
    <>
      {/* Phones: the full panel sits below the form, so keep the key numbers pinned in view. */}
      {blueprint && (
        <div className="fixed inset-x-3 bottom-3 z-20 flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-2xl lg:hidden">
          <span className="font-semibold text-teal-300">Live blueprint</span>
          <span className="font-semibold">
            {blueprint.weeks.min}–{blueprint.weeks.max} wk · {blueprint.teamSize} people · {blueprint.complexity.tier}
          </span>
        </div>
      )}
      <FullPreview blueprint={blueprint} typeLabel={typeLabel} />
    </>
  );
}

function FullPreview({ blueprint, typeLabel }: { blueprint: Blueprint | null; typeLabel?: string }) {
  return (
    <aside aria-label="Live blueprint preview" className="pb-16 lg:sticky lg:top-24 lg:self-start lg:pb-0">
      <div className="rounded-[var(--radius-card)] bg-ink p-6 text-white shadow-2xl shadow-ink/20">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-300">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-teal-300" />
          </span>
          Live blueprint
        </p>

        {!blueprint ? (
          <p className="mt-4 text-white/70">Pick a project type and your blueprint starts building here as you answer.</p>
        ) : (
          <div aria-live="polite" className="mt-4 space-y-5">
            <p className="font-display text-lg font-bold">{typeLabel}</p>

            <div>
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-white/70">Complexity</span>
                <span className="font-semibold">
                  {blueprint.complexity.tier} · {blueprint.complexity.score}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-300 to-sky-400 transition-all duration-500"
                  style={{ width: `${blueprint.complexity.score}%` }}
                />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/5 p-3">
                <dt className="text-xs text-white/60">Timeline</dt>
                <dd className="font-display text-xl font-extrabold">
                  {blueprint.weeks.min}–{blueprint.weeks.max}
                  <span className="text-sm font-semibold text-white/70"> wk</span>
                </dd>
              </div>
              <div className="rounded-2xl bg-white/5 p-3">
                <dt className="text-xs text-white/60">Team</dt>
                <dd className="font-display text-xl font-extrabold">
                  {blueprint.teamSize}
                  <span className="text-sm font-semibold text-white/70"> people</span>
                </dd>
              </div>
            </dl>

            <div className="rounded-2xl border border-dashed border-white/20 p-3">
              <p className="text-xs text-white/60">Indicative budget</p>
              <p className="mt-1 select-none font-display text-xl font-extrabold blur-[6px]" aria-hidden>
                ₹0.0L – ₹00.0L
              </p>
              <p className="text-sm text-teal-200">🔒 Unlocks with your full blueprint</p>
            </div>

            <div>
              <p className="text-xs text-white/60">Stack so far</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {blueprint.stack.slice(0, 8).map((s) => (
                  <li key={s} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
