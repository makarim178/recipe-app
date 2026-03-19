import { formatScaleFactor } from "~/lib/format-scale-factor";
import type { ScaleActionSuccess } from "~/types/scale-action";
import { ScaledReportTable } from "./ScaledReportTable";

type ScaledReportExportProps = {
  recipeTitle: string;
  scaleResult: ScaleActionSuccess;
  pdfBusy: boolean;
  onPrint: () => void;
  onDownloadPdf: () => void;
};

export function ScaledReportExport({
  recipeTitle,
  scaleResult,
  pdfBusy,
  onPrint,
  onDownloadPdf,
}: ScaledReportExportProps) {
  return (
    <div id="scale-report-printable" className="mt-8 print:mt-0">
      <div className="mb-4 hidden print:block">
        <h1 className="font-display text-2xl font-bold text-black">{recipeTitle}</h1>
        <p className="mt-1 text-sm text-gray-800">Scaled amounts report</p>
        <p className="mt-2 text-sm text-black">
          Scale factor:{" "}
          <span className="font-mono font-semibold">
            ×{formatScaleFactor(scaleResult.scaleFactor)}
          </span>
        </p>
        <p className="mt-1 text-xs text-gray-600">{new Date().toLocaleString()}</p>
      </div>
      <p className="print:hidden text-sm text-[var(--muted)]">
        Scale factor:{" "}
        <span className="font-mono text-[var(--accent)]">
          ×{formatScaleFactor(scaleResult.scaleFactor)}
        </span>
      </p>
      <ScaledReportTable rows={scaleResult.rows} />
      <div className="print:hidden mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onPrint}
          className="rounded-full border border-[var(--border)] bg-[var(--input-bg)] px-5 py-2.5 text-sm font-medium text-[var(--fg)] transition hover:border-[var(--accent)]/50"
        >
          Print report
        </button>
        <button
          type="button"
          disabled={pdfBusy}
          onClick={() => void onDownloadPdf()}
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)] disabled:opacity-50"
        >
          {pdfBusy ? "Preparing PDF…" : "Download PDF"}
        </button>
      </div>
    </div>
  );
}
