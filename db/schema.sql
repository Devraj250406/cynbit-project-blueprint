-- Same DDL the app runs automatically on first use (src/lib/leads/postgres-store.ts).
CREATE TABLE IF NOT EXISTS leads (
  id           TEXT PRIMARY KEY,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  status       TEXT NOT NULL DEFAULT 'new',   -- new | contacted | qualified | won | lost
  email        TEXT NOT NULL,
  project_type TEXT NOT NULL,
  score        INTEGER NOT NULL,              -- 0-100 lead score
  tier         TEXT NOT NULL,                 -- hot | warm | cold
  estimate_min INTEGER NOT NULL,              -- INR
  estimate_max INTEGER NOT NULL,              -- INR
  payload      JSONB NOT NULL                 -- contact, answers, blueprint, score breakdown
);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
