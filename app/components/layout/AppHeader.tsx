import { Link } from "react-router";

const navLinkClass =
  "text-[var(--muted)] transition hover:text-[var(--accent)]";

export function AppHeader() {
  return (
    <header className="print:hidden border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link
          to="/"
          className="font-display text-xl font-semibold tracking-tight text-[var(--accent)] transition hover:opacity-90"
        >
          Recipe
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm font-medium sm:gap-6">
          <Link to="/" className={navLinkClass}>
            All recipes
          </Link>
          <Link to="/units" className={navLinkClass}>
            Units
          </Link>
          <Link
            to="/recipes/new"
            className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-[var(--accent-fg)] shadow-sm transition hover:brightness-110"
          >
            New recipe
          </Link>
        </nav>
      </div>
    </header>
  );
}
