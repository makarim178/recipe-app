import { Link } from "react-router";
import type { RecipeSummary } from "~/types/recipe";

type RecipeListPageProps = {
  recipes: RecipeSummary[];
  dbError: string | null;
};

function DatabaseErrorPanel({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6">
      <h1 className="font-display text-lg font-semibold text-amber-200">
        Database connection
      </h1>
      <p className="mt-2 text-sm text-amber-100/90">{message}</p>
    </div>
  );
}

function EmptyRecipeState() {
  return (
    <div className="text-center">
      <h1 className="font-display text-3xl font-bold text-[var(--fg)]">
        No recipes yet
      </h1>
      <p className="mt-2 text-[var(--muted)]">
        Create your first recipe with ingredients, units, and amounts.
      </p>
      <Link
        to="/recipes/new"
        className="mt-8 inline-block rounded-full bg-[var(--accent)] px-6 py-3 font-medium text-[var(--accent-fg)]"
      >
        Add recipe
      </Link>
    </div>
  );
}

function RecipeList({ recipes }: { recipes: RecipeSummary[] }) {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Recipes</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Open a recipe to scale ingredients by a base item.
          </p>
        </div>
      </div>
      <ul className="space-y-3">
        {recipes.map((r) => (
          <li key={r.id}>
            <Link
              to={`/recipes/${r.id}`}
              className="block rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 transition hover:border-[var(--accent)]/50 hover:shadow-md"
            >
              <span className="font-medium">{r.title}</span>
              <span className="mt-1 block text-xs text-[var(--muted)]">
                Added {new Date(r.createdAt).toLocaleDateString()}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Recipe index: list, empty state, or DB error — data comes from the route loader. */
export function RecipeListPage({ recipes, dbError }: RecipeListPageProps) {
  if (dbError) return <DatabaseErrorPanel message={dbError} />;
  if (recipes.length === 0) return <EmptyRecipeState />;
  return <RecipeList recipes={recipes} />;
}
