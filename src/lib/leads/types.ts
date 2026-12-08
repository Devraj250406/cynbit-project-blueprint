import type { Blueprint } from "@/lib/blueprint/estimate";
import type { BlueprintInput, LeadStatus } from "@/lib/blueprint/schema";
import type { LeadTier, ScoreBreakdown } from "./score";

export type Lead = {
  id: string;
  createdAt: string;
  status: LeadStatus;
  contact: {
    name: string;
    email: string;
    company?: string;
    phone?: string;
    notes?: string;
  };
  input: BlueprintInput;
  blueprint: Blueprint;
  score: number;
  tier: LeadTier;
  scoreBreakdown: ScoreBreakdown;
};

export interface LeadStore {
  readonly kind: "postgres" | "memory";
  create(lead: Lead): Promise<void>;
  get(id: string): Promise<Lead | null>;
  list(): Promise<Lead[]>;
  updateStatus(id: string, status: LeadStatus): Promise<Lead | null>;
}
