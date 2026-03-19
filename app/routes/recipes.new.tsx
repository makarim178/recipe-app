import { Link, redirect, useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/recipes.new";
import { RecipeForm } from "~/components/recipes/RecipeForm";
import { useRecipeStepsForm } from "~/hooks/useRecipeStepsForm";
import { createRecipe } from "~/server/recipes.repository.server";
import { listUnits } from "~/server/units.repository.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "New recipe | Recipe" }];
}

export async function loader() {
  try {
    const units = await listUnits();
    return { units };
  } catch {
    return { units: [] };
  }
}

export async function action({ request }: Route.ActionArgs) {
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
    const id = await createRecipe(title, steps);
    return redirect(`/recipes/${id}`);
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Failed to save recipe.",
    };
  }
}

export default function RecipesNewRoute() {
  const { units } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";

  const defaultUnitId = units.length > 0 ? units[0].id : undefined;
  const form = useRecipeStepsForm(defaultUnitId);

  return (
    <RecipeForm
      heading="New recipe"
      description={
        <>
          One recipe title, then one or more <strong>steps</strong> (each with its
          own title). Add ingredients under each step. Units come from the{" "}
          <Link to="/units" className="text-[var(--accent)] hover:underline">
            Units
          </Link>{" "}
          page.
        </>
      }
      submitLabel="Save recipe"
      submittingLabel="Saving…"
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
