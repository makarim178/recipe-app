import {
  Link,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
} from "react-router";
import type { Route } from "./+types/recipes.$recipeId.edit";
import { RecipeForm } from "~/components/recipes/RecipeForm";
import { useRecipeStepsForm } from "~/hooks/useRecipeStepsForm";
import { recipeDetailToStepBlocks } from "~/lib/recipe-to-form";
import { getRecipeById, updateRecipe } from "~/server/recipes.repository.server";
import { listUnits } from "~/server/units.repository.server";
import type { RecipeDetail } from "~/types/recipe";
import type { Unit } from "~/types/unit";

export function meta({ data }: Route.MetaArgs) {
  if (!data?.recipe) return [{ title: "Edit recipe | Recipe" }];
  return [{ title: `Edit ${data.recipe.title} | Recipe` }];
}

export async function loader({ params }: Route.LoaderArgs) {
  const id = Number(params.recipeId);
  if (!Number.isFinite(id) || id < 1) {
    throw new Response("Not found", { status: 404 });
  }
  const recipe = await getRecipeById(id);
  if (!recipe) throw new Response("Not found", { status: 404 });
  let units: Unit[] = [];
  try {
    units = await listUnits();
  } catch {
    units = [];
  }
  return { recipe, units };
}

export async function action({ request, params }: Route.ActionArgs) {
  const recipeId = Number(params.recipeId);
  if (!Number.isFinite(recipeId) || recipeId < 1) {
    return { error: "Invalid recipe." };
  }
  const formData = await request.formData();
  const title = String(formData.get("title") ?? "");
  const raw = String(formData.get("steps") ?? "[]");
  let steps: {
    title: string;
    ingredients: { ingredient: string; unitId: number; amount: number }[];
  }[];
  try {
    steps = JSON.parse(raw);
  } catch {
    return { error: "Invalid step data." };
  }
  if (!Array.isArray(steps) || steps.length === 0) {
    return { error: "Add at least one step with a title and ingredients." };
  }
  try {
    await updateRecipe(recipeId, title, steps);
    return redirect(`/recipes/${recipeId}`);
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Failed to update recipe.",
    };
  }
}

function RecipeEditFormInner({
  recipe,
  units,
}: {
  recipe: RecipeDetail;
  units: Unit[];
}) {
  const defaultUnitId = units.length > 0 ? units[0].id : undefined;
  const initialSteps = recipeDetailToStepBlocks(recipe);
  const form = useRecipeStepsForm(defaultUnitId, initialSteps);
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";

  return (
    <RecipeForm
      heading="Edit recipe"
      description={
        <>
          Update the title, steps, and ingredients. Changes replace the existing
          steps.{" "}
          <Link to="/units" className="text-[var(--accent)] hover:underline">
            Units
          </Link>{" "}
          are shared across recipes.
        </>
      }
      defaultTitle={recipe.title}
      submitLabel="Save changes"
      submittingLabel="Saving…"
      footerLink={
        <Link
          to={`/recipes/${recipe.id}`}
          className="text-sm text-[var(--muted)] hover:text-[var(--accent)]"
        >
          Cancel
        </Link>
      }
      units={units}
      steps={form.steps}
      addStep={form.addStep}
      removeStep={form.removeStep}
      setStepTitle={form.setStepTitle}
      addIngredientRow={form.addIngredientRow}
      removeIngredientRow={form.removeIngredientRow}
      updateIngredient={form.updateIngredient}
      stepsJson={JSON.stringify(form.toStepsPayload())}
      actionError={actionData?.error}
      isSubmitting={busy}
    />
  );
}

export default function RecipeEditRoute() {
  const { recipe, units } = useLoaderData<typeof loader>();
  return <RecipeEditFormInner key={recipe.id} recipe={recipe} units={units} />;
}
