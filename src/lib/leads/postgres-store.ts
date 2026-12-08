import postgres from "postgres";
import type { LeadStatus } from "@/lib/blueprint/schema";
import type { Lead, LeadStore } from "./types";

type Row = {
  id: string;
  created_at: Date;
  status: LeadStatus;
  score: number;
  tier: Lead["tier"];
  payload: Omit<Lead, "id" | "createdAt" | "status" | "score" | "tier">;
};

/**
 * Postgres-backed store (Neon / Supabase / Vercel Postgres all work).
 * Queryable columns are real columns; the rest of the lead is JSONB so the
 * blueprint shape can evolve without migrations.
 */
export class PostgresLeadStore implements LeadStore {
  readonly kind = "postgres" as const;
  private sql: postgres.Sql;
  private ready: Promise<void> | null = null;

  constructor(url: string) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    this.sql = postgres(url, { ssl: local ? false : "require", max: 1, idle_timeout: 20, prepare: false });
  }

  /** Creates the table on first use; see db/schema.sql for the same DDL. */
  private ensureSchema() {
    this.ready ??= this.sql`
      CREATE TABLE IF NOT EXISTS leads (
        id          TEXT PRIMARY KEY,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
        status      TEXT NOT NULL DEFAULT 'new',
        email       TEXT NOT NULL,
        project_type TEXT NOT NULL,
        score       INTEGER NOT NULL,
        tier        TEXT NOT NULL,
        estimate_min INTEGER NOT NULL,
        estimate_max INTEGER NOT NULL,
        payload     JSONB NOT NULL
      )`.then(() => this.sql`CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC)`).then(
      () => undefined,
    );
    return this.ready;
  }

  async create(lead: Lead) {
    await this.ensureSchema();
    const { id, createdAt, status, score, tier, ...payload } = lead;
    await this.sql`
      INSERT INTO leads (id, created_at, status, email, project_type, score, tier, estimate_min, estimate_max, payload)
      VALUES (${id}, ${createdAt}, ${status}, ${lead.contact.email}, ${lead.input.projectType}, ${score}, ${tier},
              ${lead.blueprint.cost.min}, ${lead.blueprint.cost.max}, ${this.sql.json(payload as never)})`;
  }

  async get(id: string) {
    await this.ensureSchema();
    const rows = await this.sql<Row[]>`SELECT * FROM leads WHERE id = ${id}`;
    return rows[0] ? toLead(rows[0]) : null;
  }

  async list() {
    await this.ensureSchema();
    const rows = await this.sql<Row[]>`SELECT * FROM leads ORDER BY created_at DESC LIMIT 500`;
    return rows.map(toLead);
  }

  async updateStatus(id: string, status: LeadStatus) {
    await this.ensureSchema();
    const rows = await this.sql<Row[]>`UPDATE leads SET status = ${status} WHERE id = ${id} RETURNING *`;
    return rows[0] ? toLead(rows[0]) : null;
  }
}

function toLead(row: Row): Lead {
  return {
    ...row.payload,
    id: row.id,
    createdAt: new Date(row.created_at).toISOString(),
    status: row.status,
    score: row.score,
    tier: row.tier,
  };
}
