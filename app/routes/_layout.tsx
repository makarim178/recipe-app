import { Outlet } from "react-router";
import { AppHeader } from "~/components/layout/AppHeader";

export default function AppLayoutRoute() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}
