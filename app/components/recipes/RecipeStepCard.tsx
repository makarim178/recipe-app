import type { StepBlock } from "~/hooks/useRecipeStepsForm";
import type { Unit } from "~/types/unit";
import { RecipeIngredientRowFields } from "./RecipeIngredientRowFields";

type RecipeStepCardProps = {
  step: StepBlock;
  stepIndex: number;
  totalSteps: number;
  units: Unit[];
  onTitleChange: (title: string) => void;
  onRemoveStep: () => void;
  onAddIngredient: () => void;
  onRemoveIngredient: (ingredientIndex: number) => void;
  onUpdateIngredient: (
    ingredientIndex: number,
    field: "ingredient" | "unitId" | "amount",
    value: string,
  ) => void;
};

export function RecipeStepCard({
  step,
  stepIndex,
  totalSteps,
  units,
  onTitleChange,
  onRemoveStep,
  onAddIngredient,
  onRemoveIngredient,
  onUpdateIngredient,
}: RecipeStepCardProps) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label
            className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]"
            htmlFor={`step-title-${step.key}`}
          >
            Step {stepIndex + 1} title
          </label>
          <input
            id={`step-title-${step.key}`}
            value={step.title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Marinade, Roasting, Sauce"
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-2.5 focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onRemoveStep}
          disabled={totalSteps <= 1}
          className="shrink-0 text-sm text-red-400 hover:text-red-300 disabled:opacity-30"
        >
          Remove step
        </button>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--muted)]">Ingredients</span>
          <button
            type="button"
            onClick={onAddIngredient}
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            + Ingredient
          </button>
        </div>
        <div className="mt-2 space-y-2">
          <div className="hidden gap-3 text-xs font-medium text-[var(--muted)] sm:grid sm:grid-cols-[1fr_120px_120px_72px]">
            <span>Name</span>
            <span>Unit</span>
            <span>Amount</span>
            <span />
          </div>
          {step.ingredients.map((row, ii) => (
            <RecipeIngredientRowFields
              key={row.key}
              row={row}
              stepIndex={stepIndex}
              rowIndex={ii}
              units={units}
              canRemoveRow={step.ingredients.length > 1}
              onRemove={() => onRemoveIngredient(ii)}
              onChange={(field, value) => onUpdateIngredient(ii, field, value)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
