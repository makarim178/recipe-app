import type { RecipeStep } from "~/types/recipe";

type RecipeStepsByStepSectionProps = {
  steps: RecipeStep[];
};

export function RecipeStepsByStepSection({ steps }: RecipeStepsByStepSectionProps) {
  return (
    <section className="print:hidden mt-10 space-y-8">
      <h2 className="text-lg font-semibold">By step</h2>
      {steps.map((step) => (
        <div key={step.id}>
          <h3 className="font-display text-base font-semibold text-[var(--accent)]">
            {step.title}
          </h3>
          <div className="mt-2 overflow-hidden rounded-xl border border-[var(--border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--card)] text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Ingredient</th>
                  <th className="px-4 py-3 font-medium">Unit</th>
                  <th className="px-4 py-3 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {step.ingredients.map((i) => (
                  <tr
                    key={i.id}
                    className="border-t border-[var(--border)] bg-[var(--input-bg)]/30"
                  >
                    <td className="px-4 py-3">{i.ingredient}</td>
                    <td className="px-4 py-3 text-[var(--muted)]">{i.unit}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {i.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
