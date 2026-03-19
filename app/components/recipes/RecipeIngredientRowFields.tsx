import type { IngredientRow } from "~/hooks/useRecipeStepsForm";
import type { Unit } from "~/types/unit";

const inputClass =
  "rounded-lg border border-[var(--border)] bg-[var(--input-bg)] px-3 py-2 text-sm focus:border-[var(--accent)] focus:outline-none";

type RecipeIngredientRowFieldsProps = {
  row: IngredientRow;
  stepIndex: number;
  rowIndex: number;
  units: Unit[];
  canRemoveRow: boolean;
  onRemove: () => void;
  onChange: (
    field: keyof Omit<IngredientRow, "key">,
    value: string,
  ) => void;
};

export function RecipeIngredientRowFields({
  row,
  stepIndex,
  rowIndex,
  units,
  canRemoveRow,
  onRemove,
  onChange,
}: RecipeIngredientRowFieldsProps) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--input-bg)]/40 p-2 sm:grid sm:grid-cols-[1fr_120px_120px_72px] sm:items-center sm:gap-2">
      <input
        id={`ingredient-name-${row.key}`}
        aria-label={`Step ${stepIndex + 1} ingredient ${rowIndex + 1}`}
        value={row.ingredient}
        onChange={(e) => onChange("ingredient", e.target.value)}
        placeholder="Chicken"
        className={inputClass}
      />
      <select
        aria-label="Unit"
        value={row.unitId}
        onChange={(e) => onChange("unitId", e.target.value)}
        className={inputClass}
      >
        <option value="">Select unit</option>
        {units.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
      <input
        type="number"
        min={0.0001}
        step="any"
        value={row.amount}
        onChange={(e) => onChange("amount", e.target.value)}
        placeholder="15"
        className={inputClass}
      />
      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemoveRow}
        className="text-sm text-red-400/90 hover:text-red-300 disabled:opacity-30"
      >
        Remove
      </button>
    </div>
  );
}
