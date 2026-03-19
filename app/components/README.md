# UI components

- **`layout/`** — Shell pieces (e.g. `AppHeader`).
- **`recipes/`** — Recipe list, `RecipeForm` (new + edit), detail, scaling, scaled report table/export.
- **`units/`** — Units list, add, and inline edit (`UnitsPage`).
- **`ui/`** — Small shared primitives (e.g. `Callout`).

## Conventions

- **Routes** (`app/routes/*.tsx`) define `meta`, `loader`, `action`, and a thin default export that wires loader/action data into these components.
- **Presentational components** take data and callbacks via props; no direct `useLoaderData` except where a feature panel owns client-only behavior (e.g. `RecipeScalingPanel` + `useFetcher`).
- **Domain types** live in `app/types/`; shared formatting in `app/lib/`.
