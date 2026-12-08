"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BUDGETS,
  COMPLIANCE,
  DESIGN_OPTIONS,
  INTEGRATIONS,
  PROJECT_TYPES,
  SCALES,
  STARTING_POINTS,
  TIMELINES,
  getProjectType,
  type ProjectTypeId,
} from "@/lib/blueprint/catalog";
import { estimate, type Blueprint } from "@/lib/blueprint/estimate";
import { contactSchema, type BlueprintInput } from "@/lib/blueprint/schema";
import { BlueprintReport } from "./blueprint-report";
import { ChoiceCards, CheckCards, TextField } from "./controls";
import { LivePreview } from "./live-preview";
import { ReportActions } from "./report-actions";

type Draft = Omit<BlueprintInput, "projectType"> & { projectType: ProjectTypeId | null };
type ContactDraft = { name: string; email: string; company: string; phone: string; notes: string; website: string };

const STEPS = ["Project", "Capabilities", "Context", "Timeline & budget", "Your details"] as const;
const STORAGE_KEY = "cynbit-blueprint-draft";

const EMPTY_DRAFT: Draft = {
  projectType: null,
  features: [],
  integrations: [],
  scale: "pilot",
  compliance: "none",
  startingPoint: "new",
  design: "need",
  timeline: "standard",
  budget: "unsure",
};
const EMPTY_CONTACT: ContactDraft = { name: "", email: "", company: "", phone: "", notes: "", website: "" };

export function BlueprintWizard() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [contact, setContact] = useState<ContactDraft>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: string; blueprint: Blueprint; input: BlueprintInput } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const restored = useRef(false);

  // Restore an unfinished draft so a refresh or a back-navigation doesn't lose answers.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { draft: Draft; step: number };
        if (parsed.draft?.projectType && getProjectType(parsed.draft.projectType)) {
          setDraft({ ...EMPTY_DRAFT, ...parsed.draft });
          setStep(Math.min(Math.max(0, parsed.step), STEPS.length - 1));
        }
      }
    } catch {
      /* storage unavailable: start fresh */
    }
    restored.current = true;
  }, []);

  useEffect(() => {
    if (!restored.current || result) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, step }));
    } catch {
      /* ignore */
    }
  }, [draft, step, result]);

  const input = useMemo<BlueprintInput | null>(
    () => (draft.projectType ? { ...draft, projectType: draft.projectType } : null),
    [draft],
  );
  const preview = useMemo(() => (input ? estimate(input) : null), [input]);
  const type = draft.projectType ? getProjectType(draft.projectType) : undefined;

  function setContactField(key: keyof ContactDraft, value: string) {
    setContact((c) => ({ ...c, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  }

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function toggle(key: "features" | "integrations", id: string) {
    setDraft((d) => {
      const list = d[key] as string[];
      return { ...d, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] };
    });
    setErrors((e) => ({ ...e, features: "" }));
  }

  function validateStep(): boolean {
    const next: Record<string, string> = {};
    if (step === 0 && !draft.projectType) next.projectType = "Choose what you’re building to continue.";
    if (step === 1 && draft.features.length === 0) next.features = "Pick at least one capability.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function go(to: number) {
    setStep(to);
    setServerError(null);
    requestAnimationFrame(() => {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function next() {
    if (validateStep()) go(step + 1);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    if (!input) return go(0);

    const parsed = contactSchema.safeParse(contact);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input, contact: parsed.data }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setResult({ id: data.id, blueprint: data.blueprint, input });
      sessionStorage.removeItem(STORAGE_KEY);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  function restart() {
    setResult(null);
    setDraft(EMPTY_DRAFT);
    setContact(EMPTY_CONTACT);
    setErrors({});
    go(0);
  }

  if (result) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 sm:px-6">
        <ReportActions id={result.id} onRestart={restart} />
        <BlueprintReport input={result.input} blueprint={result.blueprint} greetingName={contact.name.split(" ")[0]} />
        <ReportActions id={result.id} onRestart={restart} />
      </div>
    );
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
      <form onSubmit={submit} noValidate className="min-w-0">
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="text-brand">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </span>
            <span className="text-muted">About 2 minutes</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-surface"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={step + 1}
            aria-label="Progress"
          >
            <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm sm:p-8">
          <h1 ref={headingRef} tabIndex={-1} className="scroll-mt-24 text-2xl font-extrabold outline-none sm:text-3xl">
            {
              [
                "What are you building?",
                "Which capabilities do you need?",
                "Tell us about the context",
                "When, and roughly what budget?",
                "Where should we send your blueprint?",
              ][step]
            }
          </h1>

          <div className="mt-6 space-y-7">
            {step === 0 && (
              <>
                <ChoiceCards
                  legend="Pick the closest match"
                  name="projectType"
                  options={PROJECT_TYPES}
                  value={draft.projectType}
                  onChange={(v) => {
                    setDraft((d) => ({ ...d, projectType: v, features: d.projectType === v ? d.features : [] }));
                    setErrors({});
                  }}
                />
                {errors.projectType && (
                  <p role="alert" className="text-sm font-semibold text-red-700">
                    {errors.projectType}
                  </p>
                )}
              </>
            )}

            {step === 1 && type && (
              <>
                <CheckCards
                  legend="Capabilities"
                  description="Select everything you need in the first release."
                  options={type.features}
                  values={draft.features}
                  onToggle={(id) => toggle("features", id)}
                  error={errors.features}
                />
                <CheckCards
                  legend="Integrations"
                  description="Systems it needs to talk to (optional)."
                  options={INTEGRATIONS}
                  values={draft.integrations}
                  onToggle={(id) => toggle("integrations", id)}
                />
              </>
            )}

            {step === 2 && (
              <>
                <ChoiceCards legend="Expected users in year one" name="scale" options={SCALES} value={draft.scale} onChange={(v) => update("scale", v)} columns="sm:grid-cols-3" />
                <ChoiceCards legend="Data sensitivity" name="compliance" options={COMPLIANCE} value={draft.compliance} onChange={(v) => update("compliance", v)} />
                <ChoiceCards legend="Starting point" name="startingPoint" options={STARTING_POINTS} value={draft.startingPoint} onChange={(v) => update("startingPoint", v)} columns="sm:grid-cols-3" />
                <ChoiceCards legend="Design" name="design" options={DESIGN_OPTIONS} value={draft.design} onChange={(v) => update("design", v)} />
              </>
            )}

            {step === 3 && (
              <>
                <ChoiceCards legend="Timeline" name="timeline" options={TIMELINES} value={draft.timeline} onChange={(v) => update("timeline", v)} columns="sm:grid-cols-3" />
                <ChoiceCards legend="Budget range" name="budget" options={BUDGETS} value={draft.budget} onChange={(v) => update("budget", v)} columns="sm:grid-cols-3" />
              </>
            )}

            {step === 4 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Full name" name="name" required autoComplete="name" value={contact.name} onChange={(v) => setContactField("name", v)} error={errors.name} />
                <TextField label="Work email" name="email" type="email" required autoComplete="email" value={contact.email} onChange={(v) => setContactField("email", v)} error={errors.email} />
                <TextField label="Company" name="company" autoComplete="organization" value={contact.company} onChange={(v) => setContactField("company", v)} error={errors.company} />
                <TextField label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" value={contact.phone} onChange={(v) => setContactField("phone", v)} error={errors.phone} />
                <div className="sm:col-span-2">
                  <TextField
                    label="Anything else we should know?"
                    name="notes"
                    multiline
                    placeholder="Goals, users, deadlines, links to existing products…"
                    value={contact.notes}
                    onChange={(v) => setContactField("notes", v)}
                    error={errors.notes}
                  />
                </div>
                {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
                <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={contact.website} onChange={(e) => setContact({ ...contact, website: e.target.value })} />
                  </label>
                </div>
                <p className="text-xs text-muted sm:col-span-2">
                  We use these details only to send your blueprint and follow up about this project.
                </p>
              </div>
            )}
          </div>

          {serverError && (
            <p role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800">
              {serverError}
            </p>
          )}

          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={step === 0}
              className="rounded-full px-5 py-3 font-semibold text-muted hover:bg-surface disabled:invisible"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-brand px-6 py-3 font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:opacity-60"
            >
              {step < STEPS.length - 1 ? "Continue →" : submitting ? "Generating…" : "Generate my blueprint"}
            </button>
          </div>
        </div>
      </form>

      <LivePreview blueprint={preview} typeLabel={type?.label} />
    </div>
  );
}
