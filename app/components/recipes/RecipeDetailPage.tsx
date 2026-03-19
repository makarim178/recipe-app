import { Link } from "react-router";
import type { RecipeDetail } from "~/types/recipe";
import { RecipeScalingPanel } from "./RecipeScalingPanel";
import { RecipeStepsByStepSection } from "./RecipeStepsByStepSection";

type RecipeDetailPageProps = {
  recipe: RecipeDetail;
};

export function RecipeDetailPage({ recipe }: RecipeDetailPageProps) {
  return (
    <div>
      <Link
        to="/"
        className="print:hidden text-sm text-[var(--muted)] hover:text-[var(--accent)]"
      >
        ← All recipes
      </Link>
      <div className="print:hidden mt-4 flex flex-wrap items-start justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">{recipe.title}</h1>
        <Link
          to={`/recipes/${recipe.id}/edit`}
          className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Edit recipe
        </Link>
      </div>
      <p className="print:hidden mt-1 text-sm text-[var(--muted)]">
        Ingredients are grouped by step. Scaling uses every ingredient across all
        steps.
      </p>

      <RecipeStepsByStepSection steps={recipe.steps} />
      <RecipeScalingPanel recipe={recipe} />
    </div>
  );
}
