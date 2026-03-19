import type { ScaledIngredientRow } from "~/types/recipe";

type ScaledReportTableProps = {
  rows: ScaledIngredientRow[];
};

export function ScaledReportTable({ rows }: ScaledReportTableProps) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-[var(--accent)]/30 print:mt-2 print:rounded-none print:border print:border-gray-300">
      <table className="w-full text-left text-sm">
        <thead className="bg-[var(--accent)]/10 text-[var(--muted)]">
          <tr>
            <th className="px-4 py-3 font-medium">Step</th>
            <th className="px-4 py-3 font-medium">Ingredient</th>
            <th className="px-4 py-3 font-medium">Unit</th>
            <th className="px-4 py-3 text-right font-medium">Scaled amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={
                row.isBase
                  ? "border-t border-[var(--border)] bg-[var(--accent)]/15"
                  : "border-t border-[var(--border)] bg-[var(--input-bg)]/20"
              }
            >
              <td className="px-4 py-3 text-[var(--muted)]">{row.stepTitle}</td>
              <td className="px-4 py-3">
                {row.ingredient}
                {row.isBase && (
                  <span className="ml-2 text-xs text-[var(--accent)]">(base)</span>
                )}
              </td>
              <td className="px-4 py-3 text-[var(--muted)]">{row.unit}</td>
              <td className="px-4 py-3 text-right tabular-nums font-medium">
                {row.scaledAmount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
