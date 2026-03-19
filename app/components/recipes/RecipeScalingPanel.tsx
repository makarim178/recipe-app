import { useFetcher } from "react-router";
import { useCallback, useId, useMemo, useState } from "react";
import { downloadScaledReportPdf } from "~/lib/scale-report-pdf";
import { flattenRecipeIngredients } from "~/types/recipe";
import type { RecipeDetail } from "~/types/recipe";
import type { ScaleActionResponse } from "~/types/scale-action";
import { ScaledReportExport } from "./ScaledReportExport";

type RecipeScalingPanelProps = {
  recipe: RecipeDetail;
};

/**
 * Scaling UI + server action live on the same route; this panel owns fetcher state and PDF/print actions.
 */
export function RecipeScalingPanel({ recipe }: RecipeScalingPanelProps) {
  const fetcher = useFetcher<ScaleActionResponse>();
  const baseSelectId = useId();
  const amountId = useId();

  const allIngredients = useMemo(
    () => flattenRecipeIngredients(recipe.steps),
    [recipe.steps],
  );

  const [baseId, setBaseId] = useState(
    () => String(allIngredients[0]?.id ?? ""),
  );
  const [newAmount, setNewAmount] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);

  const scaleResult =
    fetcher.data && "ok" in fetcher.data && fetcher.data.ok
      ? fetcher.data
      : null;
  const scaleError =
    fetcher.data && "ok" in fetcher.data && !fetcher.data.ok
      ? fetcher.data.error
      : null;

  const handlePrintReport = useCallback(() => {
    window.print();
  }, []);

  const handleDownloadPdf = useCallback(async () => {
    if (!scaleResult) return;
    setPdfBusy(true);
    try {
      await downloadScaledReportPdf(
        recipe.title,
        scaleResult.scaleFactor,
        scaleResult.rows,
      );
    } catch (err) {
      console.error(err);
      alert(
        err instanceof Error
          ? err.message
          : "Could not create PDF. Try Print → Save as PDF.",
      );
    } finally {
      setPdfBusy(false);
    }
  }, [recipe.title, scaleResult]);

  return (
    <section className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 print:mt-0 print:border-0 print:bg-white print:p-0 print:shadow-none">
      <h2 className="print:hidden font-display text-xl font-semibold">
        Scaled amounts
      </h2>
      <p className="print:hidden mt-1 text-sm text-[var(--muted)]">
        Pick any ingredient from any step as the base and enter the new amount —
        all ingredients scale together.
      </p>

      <fetcher.Form
        method="post"
        className="print:hidden mt-6 flex flex-col gap-4 sm:flex-row sm:items-end"
      >
        <input type="hidden" name="intent" value="scale" />
        <div className="flex-1">
          <label htmlFor={baseSelectId} className="text-sm text-[var(--muted)]">
            Base ingredient
          </label>
          <select
            id={baseSelectId}
            name="baseIngredientId"
            value={baseId}
            onChange={(e) => setBaseId(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-3 focus:border-[var(--accent)] focus:outline-none"
          >
            {allIngredients.map((i) => (
              <option key={i.id} value={i.id}>
                [{i.stepTitle}] {i.ingredient} ({i.amount} {i.unit})
              </option>
            ))}
          </select>
        </div>
        <div className="w-full sm:w-40">
          <label htmlFor={amountId} className="text-sm text-[var(--muted)]">
            New amount
          </label>
          <input
            id={amountId}
            name="newBaseAmount"
            type="number"
            min={0.0001}
            step="any"
            required
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="5"
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-3 focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={fetcher.state !== "idle" || allIngredients.length === 0}
          className="rounded-full bg-[var(--accent)] px-6 py-3 font-medium text-[var(--accent-fg)] disabled:opacity-50"
        >
          {fetcher.state !== "idle" ? "…" : "Generate report"}
        </button>
      </fetcher.Form>

      {scaleError && (
        <p className="print:hidden mt-4 text-sm text-red-300">{scaleError}</p>
      )}

      {scaleResult && (
        <ScaledReportExport
          recipeTitle={recipe.title}
          scaleResult={scaleResult}
          pdfBusy={pdfBusy}
          onPrint={handlePrintReport}
          onDownloadPdf={handleDownloadPdf}
        />
      )}
    </section>
  );
}
