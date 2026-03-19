import { useEffect, useState } from "react";
import { Form } from "react-router";
import type { Unit } from "~/types/unit";
import { Callout } from "~/components/ui/Callout";

type UnitsPageProps = {
  units: Unit[];
  loadError: string | null;
  actionError: string | null | undefined;
  actionSuccess: boolean | undefined;
  /** Which action succeeded (for message text). */
  actionIntent: "create" | "update" | null | undefined;
  /** After a successful update, clear inline edit UI for that id. */
  updatedUnitId: number | null | undefined;
  isSubmitting: boolean;
};

export function UnitsPage({
  units,
  loadError,
  actionError,
  actionSuccess,
  actionIntent,
  updatedUnitId,
  isSubmitting,
}: UnitsPageProps) {
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    if (actionSuccess && actionIntent === "update" && updatedUnitId != null) {
      setEditingId((current) =>
        current === updatedUnitId ? null : current,
      );
    }
  }, [actionSuccess, actionIntent, updatedUnitId]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Units</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Add and edit units here; they appear in the ingredient dropdown when
        creating recipes.
      </p>

      {loadError && (
        <div className="mt-4">
          <Callout variant="warning">{loadError}</Callout>
        </div>
      )}

      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="text-lg font-semibold">Add unit</h2>
          <Form method="post" className="mt-4 flex flex-wrap gap-3">
            <input type="hidden" name="intent" value="create" />
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. pinch, oz, lb"
              className="min-w-[140px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-2.5 text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 font-medium text-[var(--accent-fg)] disabled:opacity-50"
            >
              {isSubmitting ? "Adding…" : "Add unit"}
            </button>
          </Form>
          {actionError && !actionSuccess && actionIntent !== "update" && (
            <div className="mt-3">
              <Callout variant="error">{actionError}</Callout>
            </div>
          )}
          {actionSuccess && actionIntent === "create" && (
            <p className="mt-3 text-sm text-[var(--accent)]">Unit added.</p>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Existing units</h2>
          {units.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">
              No units yet. Add one above.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {units.map((u) => (
                <li key={u.id}>
                  {editingId === u.id ? (
                    <Form
                      method="post"
                      className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 sm:flex-row sm:flex-wrap sm:items-center"
                    >
                      <input type="hidden" name="intent" value="update" />
                      <input type="hidden" name="unitId" value={u.id} />
                      <label className="sr-only" htmlFor={`unit-name-${u.id}`}>
                        Unit name
                      </label>
                      <input
                        id={`unit-name-${u.id}`}
                        type="text"
                        name="name"
                        required
                        defaultValue={u.name}
                        className="min-w-[140px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-2.5 text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-fg)] disabled:opacity-50"
                        >
                          {isSubmitting ? "Saving…" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--fg)]"
                        >
                          Cancel
                        </button>
                      </div>
                    </Form>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm">
                      <span>{u.name}</span>
                      <button
                        type="button"
                        onClick={() => setEditingId(u.id)}
                        className="shrink-0 text-[var(--accent)] hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {actionError && !actionSuccess && actionIntent === "update" && (
            <div className="mt-3">
              <Callout variant="error">{actionError}</Callout>
            </div>
          )}
          {actionSuccess && actionIntent === "update" && (
            <p className="mt-3 text-sm text-[var(--accent)]">Unit updated.</p>
          )}
        </section>
      </div>
    </div>
  );
}
