import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  layout("routes/_layout.tsx", [
    index("routes/recipes._index.tsx"),
    route("recipes/new", "routes/recipes.new.tsx"),
    route("recipes/:recipeId/edit", "routes/recipes.$recipeId.edit.tsx"),
    route("recipes/:recipeId", "routes/recipes.$recipeId.tsx"),
    route("units", "routes/units._index.tsx"),
  ]),
  route("api/recipes", "routes/api.recipes.tsx"),
] satisfies RouteConfig;
