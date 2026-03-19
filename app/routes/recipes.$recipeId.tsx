import { useLoaderData } from "react-router";
import type { Route } from "./+types/recipes.$recipeId";
import { RecipeDetailPage } from "~/components/recipes/RecipeDetailPage";
import { scaleRecipeByBaseIngredient } from "~/lib/scale-recipe";
import { getRecipeById } from "~/server/recipes.repository.server";
import { flattenRecipeIngredients } from "~/types/recipe";
import type {
  ScaleActionFail,
  ScaleActionSuccess,
} from "~/types/scale-action";

export function meta({ data }: Route.MetaArgs) {
  if (!data?.recipe) return [{ title: "Recipe | Recipe" }];
  return [{ title: `${data.recipe.title} | Recipe` }];
}

export async function loader({ params }: Route.LoaderArgs) {
  const id = Number(params.recipeId);
  if (!Number.isFinite(id) || id < 1) {
    throw new Response("Not found", { status: 404 });
  }
  const recipe = await getRecipeById(id);
  if (!recipe) throw new Response("Not found", { status: 404 });
  return { recipe };
}

export async function action({ request, params }: Route.ActionArgs) {
  const recipeId = Number(params.recipeId);
  const formData = await request.formData();
  if (String(formData.get("intent")) !== "scale") {
    return Response.json(
      { ok: false, error: "Invalid request" } satisfies ScaleActionFail,
      { status: 400 },
    );
  }
  const recipe = await getRecipeById(recipeId);
  if (!recipe) {
    return Response.json(
      { ok: false, error: "Recipe not found" } satisfies ScaleActionFail,
      { status: 404 },
    );
  }
  const allIngredients = flattenRecipeIngredients(recipe.steps);
  const baseIngredientId = Number(formData.get("baseIngredientId"));
  const newBaseAmount = Number(formData.get("newBaseAmount"));
  try {
    const { scaleFactor, rows } = scaleRecipeByBaseIngredient(
      allIngredients,
      baseIngredientId,
      newBaseAmount,
    );
    return Response.json({
      ok: true,
      scaleFactor,
      rows,
    } satisfies ScaleActionSuccess);
  } catch (e) {
    return Response.json({
      ok: false,
      error: e instanceof Error ? e.message : "Could not scale recipe.",
    } satisfies ScaleActionFail);
  }
}

export default function RecipeDetailRoute() {
  const { recipe } = useLoaderData<typeof loader>();
  return <RecipeDetailPage recipe={recipe} />;
}
