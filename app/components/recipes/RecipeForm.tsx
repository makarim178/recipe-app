import type { ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Form, Link } from "react-router";
import type { StepBlock } from "~/hooks/useRecipeStepsForm";
import type { Unit } from "~/types/unit";
import { Callout } from "~/components/ui/Callout";
import { RecipeStepCard } from "./RecipeStepCard";

export type RecipeFormProps = {
  units: Unit[];
  steps: StepBlock[];
  addStep: () => void;
  removeStep: (index: number) => void;
  setStepTitle: (index: number, title: string) => void;
  addIngredientRow: (stepIndex: number) => void;
  removeIngredientRow: (stepIndex: number, ingIndex: number) => void;
  updateIngredient: (
    stepIndex: number,
    ingIndex: number,
    field: "ingredient" | "unitId" | "amount",
    value: string,
  ) => void;
  stepsJson: string;
  actionError?: string | null;
  isSubmitting: boolean;
  /** Page heading */
  heading: string;
  /** Intro under heading */
  description: ReactNode;
  /** Default value for title field (edit mode). */
  defaultTitle?: string;
  submitLabel: string;
  submittingLabel: string;
  /** Optional link under form (e.g. back to recipe) */
  footerLink?: ReactNode;
};

export function RecipeForm({
  units,
  steps,
  addStep,
  removeStep,
  setStepTitle,
  addIngredientRow,
  removeIngredientRow,
  updateIngredient,
  stepsJson,
  actionError,
  isSubmitting,
  heading,
  description,
  defaultTitle = "",
  submitLabel,
  submittingLabel,
  footerLink,
}: RecipeFormProps) {
  const canSubmit = units.length > 0;
  /** Step index for Ctrl+Alt+I; updated when focus is inside a step card. */
  const lastFocusedStepRef = useRef<number | null>(null);
  const stepsLengthRef = useRef(steps.length);
  stepsLengthRef.current = steps.length;

  type PendingFocus =
    | null
    | { type: "step" }
    | { type: "ingredient"; stepIndex: number };
  const pendingFocusRef = useRef<PendingFocus>(null);

  const markStepFocus = useCallback((stepIndex: number) => {
    lastFocusedStepRef.current = stepIndex;
  }, []);

  const focusAfterAddStep = useCallback(() => {
    pendingFocusRef.current = { type: "step" };
    addStep();
  }, [addStep]);

  const focusAfterAddIngredient = useCallback(
    (stepIndex: number) => {
      pendingFocusRef.current = { type: "ingredient", stepIndex };
      addIngredientRow(stepIndex);
    },
    [addIngredientRow],
  );

  useLayoutEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    const scrollAndFocus = (el: HTMLElement | null) => {
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      requestAnimationFrame(() => {
        el.focus({ preventScroll: true });
      });
    };

    if (pending.type === "step") {
      const last = steps[steps.length - 1];
      if (last) {
        scrollAndFocus(document.getElementById(`step-title-${last.key}`));
      }
      return;
    }

    if (pending.type === "ingredient") {
      const step = steps[pending.stepIndex];
      const lastIng = step?.ingredients[step.ingredients.length - 1];
      if (lastIng) {
        scrollAndFocus(
          document.getElementById(`ingredient-name-${lastIng.key}`),
        );
      }
    }
  }, [steps]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!e.ctrlKey || !e.altKey || e.metaKey || e.shiftKey) return;
      const raw = e.key;
      const key = raw.length === 1 ? raw.toLowerCase() : raw;
      if (key === "s") {
        e.preventDefault();
        focusAfterAddStep();
        return;
      }
      if (key === "i") {
        e.preventDefault();
        const len = stepsLengthRef.current;
        const refIdx = lastFocusedStepRef.current;
        const stepIndex =
          refIdx !== null && refIdx >= 0 && refIdx < len
            ? refIdx
            : Math.max(0, len - 1);
        focusAfterAddIngredient(stepIndex);
      }
    }
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [focusAfterAddStep, focusAfterAddIngredient]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">{heading}</h1>
      <div className="mt-1 text-sm text-[var(--muted)]">{description}</div>

      <aside
        className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--muted)]"
        aria-label="Keyboard shortcuts"
      >
        <p className="font-medium text-[var(--fg)]">Keyboard shortcuts</p>
        <ul className="mt-2 list-inside list-disc space-y-1.5">
          <li>
            <KbdCombo keys={["Ctrl", "Alt", "S"]} />
            <span className="ml-1">— add a new step</span>
          </li>
          <li>
            <KbdCombo keys={["Ctrl", "Alt", "I"]} />
            <span className="ml-1">
              — add an ingredient to the step you’re editing (focus any field in
              that step); otherwise the last step is used
            </span>
          </li>
        </ul>
      </aside>

      <Form
        method="post"
        className="mt-8 space-y-10"
        aria-keyshortcuts="Control+Alt+S Control+Alt+I"
      >
        <input type="hidden" name="steps" value={stepsJson} readOnly />

        <div>
          <label
            htmlFor="recipe-title"
            className="block text-sm font-medium text-[var(--muted)]"
          >
            Recipe title
          </label>
          <input
            id="recipe-title"
            name="title"
            required
            key={defaultTitle || "new"}
            defaultValue={defaultTitle}
            placeholder="e.g. Sunday roast"
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-4 py-3 text-[var(--fg)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Steps</h2>
          <button
            type="button"
            onClick={focusAfterAddStep}
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            + Add step
          </button>
        </div>

        <div className="space-y-8">
          {steps.map((step, si) => (
            <div
              key={step.key}
              data-recipe-step-index={si}
              onFocusCapture={() => markStepFocus(si)}
            >
              <RecipeStepCard
                step={step}
                stepIndex={si}
                totalSteps={steps.length}
                units={units}
                onTitleChange={(t) => setStepTitle(si, t)}
                onRemoveStep={() => removeStep(si)}
                onAddIngredient={() => focusAfterAddIngredient(si)}
                onRemoveIngredient={(ii) => removeIngredientRow(si, ii)}
                onUpdateIngredient={(ii, field, value) =>
                  updateIngredient(si, ii, field, value)
                }
              />
            </div>
          ))}
        </div>

        {!canSubmit && (
          <Callout variant="warning">
            Add at least one unit on the{" "}
            <Link to="/units" className="font-medium underline">
              Units
            </Link>{" "}
            page before saving.
          </Callout>
        )}

        {actionError && <Callout variant="error">{actionError}</Callout>}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting || !canSubmit}
            className="rounded-full bg-[var(--accent)] px-8 py-3 font-medium text-[var(--accent-fg)] disabled:opacity-50"
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
          {footerLink}
        </div>
      </Form>
    </div>
  );
}

function KbdCombo({ keys }: { keys: string[] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle">
      {keys.map((k, i) => (
        <span key={`${k}-${i}`} className="inline-flex items-center gap-1">
          {i > 0 ? (
            <span className="text-[var(--muted)]" aria-hidden>
              +
            </span>
          ) : null}
          <kbd className="rounded-md border border-[var(--border)] bg-[var(--input-bg)] px-1.5 py-0.5 font-mono text-xs font-medium text-[var(--fg)] shadow-sm">
            {k}
          </kbd>
        </span>
      ))}
    </span>
  );
}
