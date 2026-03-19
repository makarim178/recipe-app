import type { Route } from "./+types/api.recipes";
import {
  createRecipe,
  listRecipes,
  type NewStepInput,
} from "~/server/recipes.repository.server";

/**
 * Server API (JSON):
 * GET  /api/recipes  — list recipes
 * POST /api/recipes  — create recipe (JSON): title + steps[].title + steps[].ingredients[]
 */
export async function loader() {
  try {
    const recipes = await listRecipes();
    return Response.json(recipes);
  } catch (e) {
    return Response.json(
      {
        error: e instanceof Error ? e.message : "Server error",
      },
      { status: 500 },
    );
  }
}

type CreateBody = {
  title?: string;
  steps?: NewStepInput[];
};

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405 });
  }
  let body: CreateBody;
  try {
    body = (await request.json()) as CreateBody;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const title = body.title;
  const steps = body.steps;
  if (typeof title !== "string" || !Array.isArray(steps)) {
    return Response.json(
      {
        error:
          "Expected { title: string, steps: [{ title: string, ingredients: [{ ingredient, unitId, amount }] }] }",
      },
      { status: 400 },
    );
  }
  try {
    const id = await createRecipe(title, steps);
    return Response.json({ id }, { status: 201 });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Create failed" },
      { status: 400 },
    );
  }
}

export default function ApiRecipes() {
  return null;
}
