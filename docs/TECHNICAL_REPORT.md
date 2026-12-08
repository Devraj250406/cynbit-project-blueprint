# Technical Report: Project Blueprint for cynbit.in

**Role:** Full Stack Developer Intern: practical assessment
**Deliverable:** working prototype · source repository · this report
**Repository:** [github.com/Devraj250406/cynbit-project-blueprint](https://github.com/Devraj250406/cynbit-project-blueprint) · **Live demo:** [cynbit-two.vercel.app](https://cynbit-two.vercel.app)

---

## 1. Summary

I reviewed cynbit.in as a prospective client and as a developer. The biggest gap I found is at the point of conversion: the **contact page (“Inquiry Hub”)**. It promises that the team will _“analyze your requirements and prepare a tailored strategic overview before we connect”_. In practice it is a five-field free-text form followed by a 24-hour wait.

**Project Blueprint** replaces that blank box with a two-minute guided scoping flow. The visitor gets an **instant, shareable project blueprint**: timeline, team, tech stack, delivery phases mapped to Cynbit’s own six-stage lifecycle, risks, an indicative budget range and relevant Cynbit case studies. Cynbit gets a **structured, scored lead** in a sales dashboard instead of an unstructured email.

It is a full-stack Next.js 15 + TypeScript application with a pure estimation engine shared by browser and server, a zod-validated API, pluggable Postgres/in-memory storage, a lead-scoring model and an authenticated admin dashboard. It has 20 unit tests and passes lint, type checking and the production build.

---

## 2. Analysis of the current website

### 2.1 User perspective (a founder evaluating Cynbit)

| # | Observation | Impact |
|---|---|---|
| U1 | The contact form is free text only (name, email, company, industry, message). | Visitors must write a brief from scratch, which causes high drop-off. The briefs that do arrive vary widely in quality. |
| U2 | No indication of cost, timeline or team size anywhere on the site. | The visitor cannot tell if Cynbit is in their budget before committing to a call. Many leave to compare agencies that publish ranges. |
| U3 | The page promises a “tailored strategic overview”, but the visitor gets nothing back right away (“24 H response sync”). | The site promises value it can’t deliver on the spot, and the visitor loses momentum. |
| U4 | Services, the six-stage lifecycle and 13 case studies are spread across separate pages. | Nothing connects *my* project to *their* proof. The visitor has to find the relevant case study themselves. |
| U5 | Strong claims (“3x ROI uplift”, “98% retention”) without a way to apply them to my situation. | Generic claims are less persuasive than a personalised plan. |

### 2.2 Developer perspective

| # | Observation | Notes |
|---|---|---|
| D1 | Material Symbols icon ligatures (`arrow_forward`, `north_east`, `psychology`…) appear as text in the rendered/indexed content. | Crawlers index the ligature words, and screen readers may read them aloud unless icons are `aria-hidden`. |
| D2 | `og:url` is `https://cynbit.in` and `og:title` is the same on `/services`, `/contact` and `/case-studies`. | Shared links always show the homepage card. Each page should set its own canonical URL. |
| D3 | Duplicated brand in `<title>`: “Contact Us \| Cynbit Technologies - AI & Software Solutions \| Cynbit Technologies”. | The page sets a full title and the layout's `title.template` appends the brand again. |
| D4 | Case-study images are requested through `/_next/image` at `w=3840` for card thumbnails. | A `sizes` prop would let the browser fetch roughly 600-800px variants. That is a large LCP/bandwidth win on mobile. |
| D5 | The client-logo marquee repeats the full logo list five times in the DOM. | It adds DOM weight and repeated content for screen readers. Two copies plus `aria-hidden` on the clone are enough. |
| D6 | Inquiries arrive by email/form with no structure, scoring or pipeline status. | The team cannot prioritise or report on lead quality. |

D1–D5 are small, low-risk fixes. I list them so the team can pick them up, but they don’t change outcomes on their own. U1–U4 and D6 all point at the same place: **the inquiry flow is where traffic turns into revenue, and today it gives the visitor nothing and gives Cynbit unstructured data.** That is the improvement I chose to build.

---

## 3. Problem statement

> A prospective client who reaches Cynbit’s contact page cannot learn whether their project is feasible, how long it will take or what it might cost. They must write a free-form brief and wait up to 24 hours. Cynbit receives inquiries of uneven quality with no structure or priority, and has to spend its first call collecting basic scope information.

**Goals**

1. Give visitors an immediate, credible, personalised answer (the “tailored strategic overview” the page already promises).
2. Turn that moment of value into a **qualified lead** with structured scope data.
3. Let the sales team **prioritise** leads and **track** them through a simple pipeline.
4. Be production-shaped: secure, accessible, mobile-first, tested and easy to drop into the existing Next.js site.

**Non-goals:** exact quoting (estimates are explicitly indicative), CRM replacement, payment.

---

## 4. Solution overview

| Surface | What it does |
|---|---|
| `/blueprint` | Five-step wizard: project type → capabilities & integrations → scale, data sensitivity, starting point, design → timeline & budget → contact details. A live panel recalculates timeline, team size, complexity and stack on every answer. |
| Blueprint report | Timeline range, indicative investment (₹ with ≈ USD), team, complexity score, a budget-fit verdict with an **automatic MVP / phase-2 split** when the budget is short, a delivery roadmap on Cynbit’s six lifecycle stages, recommended stack, risks, and the two most relevant **real Cynbit case studies**. It can be shared by link, saved as PDF, or used to book a discovery call. |
| `/admin` | Sales dashboard: total and hot leads, open pipeline value and average score; search; tier/status filters; sort by score or recency; expandable details with the **score breakdown**; status pipeline (new → contacted → qualified → won/lost); CSV export. |
| Webhook alert | Optional Slack/Discord message the moment a lead arrives, with tier, score, scope and budget. |

**Lead capture.** Timeline, team and complexity are shown live. The budget range unlocks when the visitor submits their details. They get something useful straight away, and they have a clear reason to leave their contact details.

---

## 5. Technical stack and why

| Choice | Why |
|---|---|
| **Next.js 15 (App Router) + React 19** | cynbit.in already runs Next.js, so this ports into the existing codebase as a route plus a few API handlers. Server components keep the admin and shared pages light; route handlers provide the API without a separate service. |
| **TypeScript (strict)** | One type system across the catalog, engine, API and UI. A renamed field fails the build instead of failing in production. |
| **Tailwind CSS v4** | Fast to build in, and the site’s brand tokens (`#006067`, Manrope / Plus Jakarta Sans, 32px radii, pill buttons) live in one `@theme` block. |
| **zod** | One schema validates the client form and re-validates the API payload, including cross-field rules (a feature must belong to the chosen project type). |
| **Postgres via `postgres` (porsager)** | Tiny, fast, serverless-friendly driver. Works with Neon, Supabase or Vercel Postgres. Queryable fields are columns; the evolving blueprint is `JSONB`, so model changes need no migrations. |
| **In-memory store fallback** | Zero-config local dev and demos with seeded sample leads; the same `LeadStore` interface makes the swap a one-line factory decision. |
| **Vitest** | Fast unit tests for the parts that carry business risk: the estimator and the scoring. |
| **Vercel** | Native Next.js hosting, preview deployments per branch, one-click Postgres integration. |

I chose a **deterministic rules engine over an LLM** for the estimate on purpose. The same answers always give the same numbers, they are explainable, they cost nothing per request, and the engine runs offline in the browser for instant feedback. An LLM fits better *on top* of this, for example to draft the discovery-call agenda from the structured scope (see §9).

---

## 6. Architecture

```mermaid
flowchart LR
  subgraph Browser
    W["Wizard UI"] -->|every answer| E1["estimate() shared engine"]
    E1 --> P["Live preview"]
    W -->|"POST /api/leads"| API
  end
  subgraph Server["Next.js route handlers"]
    API["/api/leads"] --> V["zod validation, honeypot, rate limit"]
    V --> E2["estimate() same engine, authoritative"]
    E2 --> S["scoreLead()"]
    S --> ST[("LeadStore: Postgres or memory")]
    S -.->|"after()"| WH["Slack / Discord webhook"]
    ADM["/admin, /api/leads/:id, /api/leads/export"] --> AUTH{"admin cookie"} --> ST
  end
  API --> SH["/blueprint/:id self-contained share token"]
```

```
src/
  lib/blueprint/
    catalog.ts      # every question, option, effort weight, rate - the only file to tune
    schema.ts       # zod schemas shared by client and server
    estimate.ts     # pure estimation engine (isomorphic)
    format.ts       # ₹ lakh/crore formatting
  lib/leads/
    score.ts        # transparent 0-100 lead score
    types.ts        # Lead + LeadStore interface
    postgres-store.ts / memory-store.ts / store.ts (factory)
    notify.ts       # webhook alert, never blocks or fails the request
  lib/auth.ts, lib/rate-limit.ts
  app/blueprint, app/blueprint/[id], app/admin, app/api/...
  components/blueprint/*, components/admin/dashboard.tsx
```

---

## 7. Implementation details

### 7.1 Estimation model (`estimate.ts`)

All weights live in `catalog.ts`, so Cynbit can calibrate them against past projects without touching the logic.

```
build      = baseEffort(type) + Σ feature.effort + Σ integration.effort          (person-weeks)
adjusted   = build × scale(1 | 1.15 | 1.35) × compliance(1 | 1.1 | 1.25 | 1.3) × start(1 | 0.9 | 1.2)
effort     = adjusted + design(max(2, 15%) or 0.5 if designs exist) + audit(0 | 1 | 1.5)
team       = clamp(ceil(effort / 10) + timelineDelta(-1 | 0 | +1), 2, 7)
weeks      = (effort / team) × 1.15 coordination overhead + 1      → range ×0.85 … ×1.2
cost (INR) = effort × ₹55,000 blended rate × (1 + premium(-5% | 0 | +15%))  → range ×0.85 … ×1.2
```

- **Complexity** = effort mapped to 0–100 (≈ 80 pw = 100). Tiers: Lean MVP / Standard / Advanced / Enterprise.
- **Roadmap** splits the midpoint timeline across Cynbit’s published lifecycle (Discovery 10%, Blueprint 10%, Design 15%, Build 45%, QA 12%, Launch 8%). If the client already has designs, most of the design share moves to build.
- **Team**: a lead/architect, then specialists added by signal (designer, AI/ML, DevOps, SEO, QA), with engineers making up the rest. The tests check the counts always add up to the team size.
- **Budget fit** compares the cost range with the chosen band (`fits / stretch / below / above / unknown`).
- **MVP split.** When the budget is below the estimate, the engine greedily defers the most expensive features and re-estimates until the plan fits. The visitor sees a fundable phase 1 and a phase 2, so a budget mismatch becomes a sales conversation rather than a lost lead.
- **Case studies**: tag overlap between the answers and Cynbit’s 13 published case studies; the top two are linked.

The rate and USD conversion are **illustrative placeholders**. The report and footer say so, and they are the first values to calibrate (§9).

### 7.2 Lead scoring (`score.ts`)

The score is a transparent 0–100 rule set, and every rule is shown in the dashboard so sales can trust it:

| Signal | Points |
|---|---|
| Budget fit (fits/above 30, stretch 20, unknown 10, below 5) | 30 |
| Deal size (≥ ₹15L 20, ≥ ₹6L 14, else 8) | 20 |
| Business email domain (not gmail/yahoo/outlook…) | 15 |
| Company named | 10 |
| Urgency (urgent 10, standard 6, flexible 2) | 10 |
| Detailed brief (≥ 40 chars 10, any 4) | 10 |
| Phone shared | 5 |

Tiers: **hot ≥ 70**, **warm ≥ 45**, **cold** otherwise.

### 7.3 API and data

- `POST /api/leads`: validate (zod) → **recompute the blueprint server-side** (never trust client numbers) → score → store → respond. The webhook runs in `after()`, so it never delays or fails the response.
- The response includes a self-contained share token built from validated project scope and the visitor’s first name. The report page validates that token and recomputes the estimate, so the link works across serverless instances without storing contact details in the URL.
- `GET /api/leads`, `PATCH /api/leads/:id`, `GET /api/leads/export`: admin only.
- Postgres table `leads` (see `db/schema.sql`) has indexed columns for status, score, tier and estimate, plus a `JSONB` payload. The table is created automatically on first use.

### 7.4 Security and privacy

- Schema validation on every input, including enum allow-lists and cross-field checks.
- **Honeypot** field plus a **per-IP rate limit** (5 submissions/min, 10 login attempts/min).
- Admin session: `ADMIN_PASSWORD` is compared in **constant time**. The cookie stores a SHA-256 derivative, never the password, and is `httpOnly`, `SameSite=Lax` and `Secure` in production.
- CSV export neutralises **spreadsheet formula injection** (`=`, `+`, `-`, `@`).
- Shared blueprint links contain project scope and the visitor’s first name, but no contact details. Anyone with a link can view that project information; the page is marked `noindex`.
- No secrets in the client bundle; `server-only` guards server modules.

### 7.5 Accessibility and UX

- Native radio and checkbox inputs inside card labels: full keyboard support, a visible focus ring, and correct semantics for screen readers.
- Focus moves to each step's heading when the step changes. The progress bar exposes `aria-valuenow`. Errors use `role="alert"` and `aria-describedby`.
- There is a skip link, and `prefers-reduced-motion` is respected.
- Mobile-first: no horizontal scroll at 375px. A pinned live summary bar on phones keeps the numbers visible while the full panel sits below the form.
- The draft is saved in `sessionStorage`, so a refresh doesn’t lose the visitor's answers.
- Print stylesheet: “Download PDF” produces a clean report without navigation chrome.

---

## 8. Results

### 8.1 Verification

| Check | Result |
|---|---|
| Unit tests (`npm test`) | **20 / 20 passing**: effort model, ranges, team bounds, urgency premium, budget fit, MVP split, case-study matching, stack de-duplication, schema cross-field rules, ₹ formatting, scoring tiers, store ordering/status updates, share-token validation |
| Type check + ESLint | Clean |
| Production build | Passes. `/blueprint` first load is **140 kB JS**; the home page is static (106 kB) |
| End-to-end, manual in a browser | Wizard validation, live preview, submission, report, share link (200), unknown link (404), invalid payload (**422**), invalid status (**422**), status update persisted, CSV export, phone layout at 375px |

### 8.2 Example output

A SaaS product with multi-tenancy, subscription billing, AI features and an LLM integration, on an urgent timeline with a ₹8–20 lakh budget, gives this blueprint:
**8–11 weeks · ₹14.8L–₹20.9L (≈ $16.8K–$23.8K) · 4-person team · Standard complexity (35/100)**.
The verdict is “upper end may stretch your budget”, with a roadmap across all six lifecycle stages and linked EContentPrep and GlobalPay case studies. The lead arrived in the dashboard as **hot (85/100)** with the full breakdown.

### 8.3 Expected business impact and how to measure it

I can’t measure conversion without production traffic, so these are **hypotheses with a measurement plan**, not claims:

| Hypothesis | Metric | How |
|---|---|---|
| Visitors who see a personalised plan are more likely to submit | Contact-page → submitted-lead conversion | A/B test the current form vs. Blueprint (50/50) for 4 weeks |
| Structured scope shortens qualification | Time from inquiry to first proposal | Compare the median before and after, using dashboard status timestamps |
| Scoring focuses effort | Win rate of hot vs. warm vs. cold leads | Status pipeline + CSV export |
| Faster first response | Minutes from lead to first contact | Webhook alerts + the `contacted` status |

Step-level analytics events (e.g. `blueprint_step_viewed`, `blueprint_submitted`) would show where visitors drop off. They are a one-line addition per step once Cynbit picks an analytics tool.

---

## 9. Limitations and next steps

1. **Calibrate the model.** Replace the illustrative rate and weights in `catalog.ts` with figures from Cynbit’s past projects (actual vs. estimated weeks per project type). This is the most important step before going live.
2. **Persistence on the demo.** Without `DATABASE_URL` the demo uses in-memory storage, which serverless instances don’t share. Connect Neon/Vercel Postgres (one click) for real use.
3. **Email delivery.** Send the blueprint to the visitor and an alert to sales by email (Resend/SES), in addition to the webhook.
4. **AI layer on top of structured data.** Use an LLM to turn the structured scope into a discovery-call agenda and clarifying questions for the sales team. The numbers stay deterministic.
5. **CRM sync.** Push leads to HubSpot/Zoho via the same `after()` hook.
6. **Admin hardening.** Move from a shared password to SSO / per-user accounts with an audit log; use Redis (Upstash) for distributed rate limiting.
7. **Integrate into cynbit.in.** Mount `/blueprint` as the primary CTA on `/contact` (“Get an instant blueprint”), keep the free-text form as a fallback, and fix the quick wins D1–D5.
8. **Localisation.** Add a USD/EUR display toggle for international leads (the engine already computes USD).

---

## 10. How to run

```bash
npm install
npm run dev          # http://localhost:3000 (in-memory store with demo leads)
npm test             # unit tests
npm run build        # production build
```

Environment variables (all optional; see `.env.example`): `DATABASE_URL`, `ADMIN_PASSWORD`, `LEAD_WEBHOOK_URL`.
