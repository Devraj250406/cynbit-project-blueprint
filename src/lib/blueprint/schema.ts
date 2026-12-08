import { z } from "zod";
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
} from "./catalog";

const ids = <T extends { id: string }>(list: readonly T[]) =>
  list.map((o) => o.id) as [T["id"], ...T["id"][]];

/** Everything the visitor tells us about the project (no personal data). */
export const blueprintInputSchema = z
  .object({
    projectType: z.enum(ids(PROJECT_TYPES)),
    features: z.array(z.string().max(40)).max(12).default([]),
    integrations: z.array(z.enum(ids(INTEGRATIONS))).max(INTEGRATIONS.length).default([]),
    scale: z.enum(ids(SCALES)),
    compliance: z.enum(ids(COMPLIANCE)),
    startingPoint: z.enum(ids(STARTING_POINTS)),
    design: z.enum(ids(DESIGN_OPTIONS)),
    timeline: z.enum(ids(TIMELINES)),
    budget: z.enum(ids(BUDGETS)),
  })
  .superRefine((input, ctx) => {
    const type = getProjectType(input.projectType);
    const allowed = new Set(type?.features.map((f) => f.id));
    for (const f of input.features) {
      if (!allowed.has(f)) {
        ctx.addIssue({ code: "custom", path: ["features"], message: `"${f}" is not a ${input.projectType} feature` });
      }
    }
    if (new Set(input.features).size !== input.features.length) {
      ctx.addIssue({ code: "custom", path: ["features"], message: "Duplicate features" });
    }
  });

export type BlueprintInput = z.infer<typeof blueprintInputSchema>;

const phoneRegex = /^[+()\-\s\d]{7,20}$/;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Please enter a valid email").max(120),
  company: z.string().trim().max(100).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  /** Honeypot — real users never see or fill this field. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type Contact = z.infer<typeof contactSchema>;

export const leadRequestSchema = z.object({
  input: blueprintInputSchema,
  contact: contactSchema,
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const leadStatusSchema = z.object({ status: z.enum(LEAD_STATUSES) });
