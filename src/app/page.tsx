import Link from "next/link";

const before = [
  "A free-text form: “Tell us what you’re building”",
  "Visitors leave with no idea of cost or timeline",
  "Sales gets unstructured emails and asks the same questions again",
  "Every inquiry looks the same: no way to spot the hot ones",
  "Up to 24 hours before the visitor hears anything back",
];

const after = [
  "A two-minute guided scoping flow, one question at a time",
  "An instant blueprint: timeline, team, stack, phases and budget range",
  "Structured answers land in a dashboard, ready to quote from",
  "Each lead is scored 0–100 with the reasons shown",
  "Hot leads can trigger an instant Slack or Discord alert",
];

const steps = [
  { n: "01", title: "Describe the project", body: "Pick what you are building, the features you need and how it should scale." },
  { n: "02", title: "Watch it take shape", body: "A live preview updates timeline, team size and complexity with every answer." },
  { n: "03", title: "Get your blueprint", body: "Receive a shareable, printable blueprint mapped to Cynbit's six-stage delivery lifecycle." },
];

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Inquiry Hub, upgraded
        </p>
        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
          Know your project’s <span className="text-brand">scope, timeline &amp; budget</span> in two minutes.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed">
          Cynbit’s contact page promises a “tailored strategic overview” but only offers a blank message box. Project
          Blueprint delivers that overview on the spot, and gives the sales team a qualified, structured lead instead
          of an email.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/blueprint"
            className="rounded-full bg-brand px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark"
          >
            Build my blueprint →
          </Link>
          <Link href="/admin" className="rounded-full border border-line bg-white px-6 py-3.5 font-semibold text-brand hover:border-brand/40">
            See the sales dashboard
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-4 pb-16 sm:px-6 md:grid-cols-2">
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-7">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Today on cynbit.in/contact</h2>
          <ul className="mt-4 space-y-3">
            {before.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className="mt-0.5 text-muted">✕</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[var(--radius-card)] bg-brand p-7 text-white shadow-2xl shadow-brand/25">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white/70">With Project Blueprint</h2>
          <ul className="mt-4 space-y-3">
            {after.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className="mt-0.5 text-teal-200">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h2 className="text-3xl font-extrabold">How it works</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-[var(--radius-card)] border border-line bg-white p-6">
              <span className="font-display text-sm font-extrabold text-brand">{s.n}</span>
              <h3 className="mt-2 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
