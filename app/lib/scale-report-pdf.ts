import { formatScaleFactor } from "~/lib/format-scale-factor";
import type { ScaledIngredientRow } from "~/types/recipe";

/**
 * Client-only: builds a PDF from scaled report data (dynamic import avoids SSR issues).
 */
export async function downloadScaledReportPdf(
  recipeTitle: string,
  scaleFactor: number,
  rows: ScaledIngredientRow[],
): Promise<void> {
  const [{ jsPDF }, autoTableMod] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableMod.default;

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(recipeTitle, 14, 18);
  doc.setFontSize(10);
  doc.text("Scaled amounts report", 14, 26);
  doc.text(`Scale factor: ×${formatScaleFactor(scaleFactor)}`, 14, 32);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);

  autoTable(doc, {
    startY: 44,
    head: [["Step", "Ingredient", "Unit", "Scaled amount"]],
    body: rows.map((r) => [
      r.stepTitle,
      r.ingredient + (r.isBase ? " (base)" : ""),
      r.unit,
      String(r.scaledAmount),
    ]),
    headStyles: { fillColor: [22, 163, 74] },
    styles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  const safe = recipeTitle.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40) || "recipe";
  doc.save(`scaled-report-${safe}.pdf`);
}
