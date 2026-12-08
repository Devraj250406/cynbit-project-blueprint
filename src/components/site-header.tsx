import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line/70 bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Cynbit Project Blueprint home">
          <span aria-hidden className="grid size-8 place-items-center rounded-xl bg-brand font-display text-sm font-extrabold text-white">
            C
          </span>
          <span className="font-display text-lg font-extrabold text-ink">Cynbit</span>
          <span className="hidden rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand sm:inline">
            Project Blueprint
          </span>
        </Link>
        <nav className="flex items-center gap-1 whitespace-nowrap text-sm font-semibold sm:gap-2">
          <Link href="/admin" className="rounded-full px-3 py-2 text-body hover:bg-surface">
            <span className="sm:hidden">Dashboard</span>
            <span className="hidden sm:inline">Sales dashboard</span>
          </Link>
          <Link href="/blueprint" className="rounded-full bg-brand px-4 py-2 text-white shadow-lg shadow-brand/20 hover:bg-brand-dark">
            Get blueprint
          </Link>
        </nav>
      </div>
    </header>
  );
}
