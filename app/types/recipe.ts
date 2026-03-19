export type RecipeSummary = {
  id: number;
  title: string;
  createdAt: string;
};

/** One row in RecipeIngredients (belongs to a step). */
export type RecipeIngredient = {
  id: number;
  stepId: number;
  stepTitle: string;
  ingredient: string;
  unit: string;
  unitId: number;
  amount: number;
};

export type RecipeStep = {
  id: number;
  recipeId: number;
  stepOrder: number;
  title: string;
  ingredients: RecipeIngredient[];
};

export type RecipeDetail = RecipeSummary & {
  steps: RecipeStep[];
};

/** All ingredients flattened (same ids as DB) — used for scaling. */
export function flattenRecipeIngredients(steps: RecipeStep[]): RecipeIngredient[] {
  return steps.flatMap((s) => s.ingredients);
}

export type ScaledIngredientRow = {
  id: number;
  stepTitle: string;
  ingredient: string;
  unit: string;
  originalAmount: number;
  scaledAmount: number;
  isBase: boolean;
};
