import { useCallback, useState } from "react";
import type { NewStepInput } from "~/server/recipes.repository.server";

export type IngredientRow = {
  key: string;
  ingredient: string;
  unitId: string;
  amount: string;
};

export type StepBlock = {
  key: string;
  title: string;
  ingredients: IngredientRow[];
};

function newKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function emptyIngredient(defaultUnitId?: number): IngredientRow {
  return {
    key: newKey(),
    ingredient: "",
    unitId: defaultUnitId ? String(defaultUnitId) : "",
    amount: "",
  };
}

function emptyStep(defaultUnitId?: number): StepBlock {
  return { key: newKey(), title: "", ingredients: [emptyIngredient(defaultUnitId)] };
}

export function useRecipeStepsForm(
  defaultUnitId?: number,
  /** When provided (e.g. edit mode), seeds the form; use `key={recipeId}` on parent to reset. */
  initialSteps?: StepBlock[],
) {
  const [steps, setSteps] = useState<StepBlock[]>(() =>
    initialSteps && initialSteps.length > 0
      ? initialSteps
      : [emptyStep(defaultUnitId)],
  );

  const addStep = useCallback(() => {
    setSteps((prev) => [...prev, emptyStep(defaultUnitId)]);
  }, [defaultUnitId]);

  const removeStep = useCallback((stepIndex: number) => {
    setSteps((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== stepIndex),
    );
  }, []);

  const setStepTitle = useCallback((stepIndex: number, title: string) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === stepIndex ? { ...s, title } : s)),
    );
  }, []);

  const addIngredientRow = useCallback(
    (stepIndex: number) => {
      setSteps((prev) =>
        prev.map((s, i) =>
          i === stepIndex
            ? { ...s, ingredients: [...s.ingredients, emptyIngredient(defaultUnitId)] }
            : s,
        ),
      );
    },
    [defaultUnitId],
  );

  const removeIngredientRow = useCallback(
    (stepIndex: number, ingIndex: number) => {
      setSteps((prev) =>
        prev.map((s, i) => {
          if (i !== stepIndex) return s;
          if (s.ingredients.length <= 1) return s;
          return {
            ...s,
            ingredients: s.ingredients.filter((_, j) => j !== ingIndex),
          };
        }),
      );
    },
    [],
  );

  const updateIngredient = useCallback(
    (
      stepIndex: number,
      ingIndex: number,
      field: keyof Omit<IngredientRow, "key">,
      value: string,
    ) => {
      setSteps((prev) =>
        prev.map((s, i) => {
          if (i !== stepIndex) return s;
          return {
            ...s,
            ingredients: s.ingredients.map((row, j) =>
              j === ingIndex ? { ...row, [field]: value } : row,
            ),
          };
        }),
      );
    },
    [],
  );

  const toStepsPayload = useCallback((): NewStepInput[] => {
    return steps
      .map((s) => {
        const ings = s.ingredients
          .filter(
            (r) =>
              r.ingredient.trim() &&
              r.unitId.trim() &&
              r.amount.trim() &&
              Number(r.amount) > 0,
          )
          .map((r) => ({
            ingredient: r.ingredient.trim(),
            unitId: Number(r.unitId),
            amount: Number(r.amount),
          }));
        return { title: s.title.trim(), ingredients: ings };
      })
      .filter((s) => s.title.length > 0 && s.ingredients.length > 0);
  }, [steps]);

  return {
    steps,
    addStep,
    removeStep,
    setStepTitle,
    addIngredientRow,
    removeIngredientRow,
    updateIngredient,
    toStepsPayload,
  };
}
