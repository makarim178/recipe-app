import type { RecipeIngredient, ScaledIngredientRow } from "~/types/recipe";

/**
 * Scales all ingredient amounts proportionally when the user picks a base
 * ingredient and a new amount for that base (e.g. 15 pieces → 5 pieces).
 */
export function scaleRecipeByBaseIngredient(
  ingredients: RecipeIngredient[],
  baseIngredientId: number,
  newBaseAmount: number,
): { scaleFactor: number; rows: ScaledIngredientRow[] } {
  const base = ingredients.find((i) => i.id === baseIngredientId);
  if (!base) {
    throw new Error("Base ingredient not found in this recipe.");
  }
  const original = Number(base.amount);
  if (!Number.isFinite(original) || original <= 0) {
    throw new Error("Original base amount must be greater than zero.");
  }
  if (!Number.isFinite(newBaseAmount) || newBaseAmount <= 0) {
    throw new Error("New base amount must be greater than zero.");
  }

  const scaleFactor = newBaseAmount / original;

  const rows: ScaledIngredientRow[] = ingredients.map((i) => ({
    id: i.id,
    stepTitle: i.stepTitle,
    ingredient: i.ingredient,
    unit: i.unit,
    originalAmount: Number(i.amount),
    scaledAmount: roundAmount(Number(i.amount) * scaleFactor),
    isBase: i.id === baseIngredientId,
  }));

  return { scaleFactor, rows };
}

function roundAmount(n: number): number {
  if (!Number.isFinite(n)) return n;
  return Math.round(n * 10000) / 10000;
}
