export function SiteFooter() {
  return (
    <footer className="no-print border-t border-line bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Prototype improvement for{" "}
          <a className="font-semibold text-brand hover:underline" href="https://cynbit.in/contact" target="_blank" rel="noreferrer">
            cynbit.in/contact
          </a>{" "}
          · built for the Full Stack Developer Intern assessment.
        </p>
        <p>Estimates are indicative and use illustrative rates.</p>
      </div>
    </footer>
  );
}
