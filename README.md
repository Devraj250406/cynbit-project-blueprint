# Cynbit Project Blueprint

> Instant project scoping for [cynbit.in/contact](https://cynbit.in/contact): visitors get a personalised
> blueprint in two minutes, and Cynbit gets a structured, scored lead.

**GitHub repository:** [github.com/Devraj250406/cynbit-project-blueprint](https://github.com/Devraj250406/cynbit-project-blueprint) · **Live demo:** [cynbit-two.vercel.app](https://cynbit-two.vercel.app) · **Technical report:** [docs/TECHNICAL_REPORT.md](docs/TECHNICAL_REPORT.md)

Built as the practical assessment for Cynbit’s **Full Stack Developer Intern** role.

## The problem

Cynbit’s contact page promises to _“prepare a tailored strategic overview before we connect”_, but it only offers a
free-text message box and a 24-hour wait. Visitors leave without knowing whether their project is feasible, how long
it takes or what it costs. Sales receives unstructured, unprioritised emails.

## The improvement

| | |
|---|---|
| **Guided wizard** (`/blueprint`) | Five quick steps: project type, capabilities and integrations, scale and data sensitivity, timeline and budget, contact details. |
| **Live preview** | Timeline, team size, complexity and stack recalculate on every answer. The budget range unlocks with the full blueprint. |
| **Blueprint report** | Timeline, ₹ budget range (≈ USD), team, complexity, roadmap on Cynbit’s six-stage lifecycle, stack, risks, an **automatic MVP / phase-2 split** when the budget is short, and the most relevant **Cynbit case studies**. It can be shared by link, saved as PDF, or used to book a call. |
| **Sales dashboard** (`/admin`) | Leads scored 0–100 (hot/warm/cold) with a visible breakdown, pipeline value, search, filters, status pipeline and CSV export. |
| **Instant alerts** | Optional Slack/Discord webhook for every new lead. |

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · zod · Postgres (`postgres` driver, JSONB) ·
Vitest · Vercel

The estimation engine (`src/lib/blueprint/estimate.ts`) is a **pure, isomorphic function**. The browser uses it for the
live preview, and the server re-runs it as the authoritative result, so the client can never tamper with the numbers.
Every weight and rate lives in [`src/lib/blueprint/catalog.ts`](src/lib/blueprint/catalog.ts).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no environment variables the app uses an **in-memory store seeded with demo leads**, and `/admin` is open in
demo mode.

| Script | |
|---|---|
| `npm run dev` | Dev server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run build && npm start` | Production build |

### Environment variables

Copy `.env.example` to `.env.local`. All are optional.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string (Neon, Supabase, Vercel Postgres). The `leads` table is created automatically; DDL in [`db/schema.sql`](db/schema.sql). |
| `ADMIN_PASSWORD` | Protects `/admin` and the admin APIs. Required for admin access in production; unset passwords only enable demo mode locally. |
| `LEAD_WEBHOOK_URL` | Slack/Discord incoming webhook for new-lead alerts. |

## Deploy (Vercel)

1. Push this repository to GitHub.
2. In Vercel: **Add New → Project → Import** the repository (framework is detected automatically).
3. Optional: **Storage → Create → Neon Postgres** and connect it to the project (sets `DATABASE_URL`), and add
   `ADMIN_PASSWORD`.
4. Deploy.

## Project structure

```
src/
  app/
    page.tsx                  # overview of the improvement
    blueprint/page.tsx        # wizard
    blueprint/[id]/page.tsx   # validated share token report (noindex, no contact details)
    admin/                    # dashboard + login
    api/leads/…               # create, list, update status, CSV export
    api/admin/login           # session cookie
  components/blueprint/       # wizard, controls, live preview, report, actions
  components/admin/           # dashboard
  lib/blueprint/              # catalog, zod schema, estimation engine, formatting (+ tests)
  lib/leads/                  # scoring, LeadStore (Postgres / memory), webhook (+ tests)
docs/TECHNICAL_REPORT.md      # problem, stack choices, implementation, results
db/schema.sql
```

## Security notes

Zod validation on every request · server-side recomputation · honeypot + per-IP rate limiting · constant-time password
check with a hashed `httpOnly` session cookie · CSV formula-injection protection · `noindex` share links containing only
validated project scope and the visitor’s first name (never contact details).

---

Estimates are **indicative** and use illustrative rates. Calibrate `catalog.ts` with real project data before going live.
