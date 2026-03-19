import type { StepBlock, IngredientRow } from "~/hooks/useRecipeStepsForm";
import type { RecipeDetail } from "~/types/recipe";

function newRowKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/** Maps a loaded recipe into form step blocks (new keys each time). */
export function recipeDetailToStepBlocks(recipe: RecipeDetail): StepBlock[] {
  return recipe.steps.map((s) => ({
    key: newRowKey(),
    title: s.title,
    ingredients: s.ingredients.map(
      (i): IngredientRow => ({
        key: newRowKey(),
        ingredient: i.ingredient,
        unitId: String(i.unitId),
        amount: String(i.amount),
      }),
    ),
  }));
}
