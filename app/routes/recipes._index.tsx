import { useLoaderData } from "react-router";
import type { Route } from "./+types/recipes._index";
import { RecipeListPage } from "~/components/recipes/RecipeListPage";
import { isDatabaseConfigError } from "~/server/db.server";
import { listRecipes } from "~/server/recipes.repository.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Recipes | Recipe" }];
}

export async function loader({}: Route.LoaderArgs) {
  try {
    const recipes = await listRecipes();
    return { recipes, dbError: null as string | null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not load recipes.";
    return {
      recipes: [],
      dbError: isDatabaseConfigError(e)
        ? `${msg} Create the database with database/schema.sql and set DATABASE_URL in .env.`
        : msg,
    };
  }
}

export default function RecipesIndexRoute() {
  const { recipes, dbError } = useLoaderData<typeof loader>();
  return <RecipeListPage recipes={recipes} dbError={dbError} />;
}
