# Recepe

Vite-powered **React Router 7** app with **server-side rendering (SSR)**, **server API routes**, **Tailwind CSS v4**, and **SQL Server** (SSMS).

## Features

- **Recipe** has one overall **title**, plus **multiple steps** — each step has its own **title** and **ingredients** (name, **unit** from dropdown, amount). **Units** are stored in a `Units` table; manage them via the **Units** page and pick from a dropdown when adding ingredients.
- **Scale report**: pick a **base ingredient** (from any step) and a **new amount**; every ingredient in the recipe scales by the same ratio.
- **REST API**: `GET /api/recipes`, `POST /api/recipes` (JSON).

## SQL Server (SSMS) setup

1. Install [SQL Server](https://www.microsoft.com/sql-server/sql-server-downloads) (Express is fine) and **SSMS**.
2. Run **`database/schema.sql`** (creates `RecepeDb`, `Recipes`, `RecipeSteps`, `RecipeIngredients`).
3. Copy **`.env.example`** → **`.env`**.  
   - **LocalDB** (`(localdb)\MSSQLLocalDB`): set **`SQL_LOCALDB=true`** and **`SQL_DATABASE=RecepeDb`**. You must have an **ODBC driver** installed (e.g. [ODBC Driver 17 for SQL Server](https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server) or ODBC Driver 18). If you see "Data source name not found", install one of those, or set **`SQL_ODBC_DRIVER=ODBC Driver 18 for SQL Server`** in `.env` to match your installed driver.  
   - **Full SQL Server**: set **`DATABASE_URL`** as in `.env.example`.

> **Schema:** Re-run `database/schema.sql` when the schema changes (e.g. Units table). It drops and recreates tables, so back up data if needed. The script seeds default units (Piece, g, ml, cup, etc.).

### Connection string examples

**Windows auth:**

```env
DATABASE_URL=Server=localhost;Database=RecepeDb;Trusted_Connection=true;Encrypt=true;TrustServerCertificate=true
```

**Named instance:** double backslash in `.env`:

```env
DATABASE_URL=Server=localhost\\SQLEXPRESS;Database=RecepeDb;Trusted_Connection=true;Encrypt=true;TrustServerCertificate=true
```

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Dev server (SSR + HMR)   |
| `npm run build`| Production build         |
| `npm start`    | Production server        |
| `npm run typecheck` | TypeScript + routes |

## API

```http
GET /api/recipes
```

```http
POST /api/recipes
Content-Type: application/json

{
  "title": "Sunday roast",
  "steps": [
    {
      "title": "Marinade",
      "ingredients": [
        { "ingredient": "Chicken", "unit": "Piece", "amount": 15 },
        { "ingredient": "Olive oil", "unit": "ml", "amount": 30 }
      ]
    },
    {
      "title": "Roasting",
      "ingredients": [
        { "ingredient": "Potato", "unit": "Piece", "amount": 8 }
      ]
    }
  ]
}
```

Response: `{ "id": 1 }` with status `201`.

## Project layout

- **`app/server/recipes.repository.server.ts`** — recipes, steps, ingredients.
- **`app/hooks/useRecipeStepsForm.ts`** — multi-step form on “New recipe”.
- **`app/lib/scale-recipe.ts`** — scaling logic.

## Stack

React 19, React Router 7 (Vite), Tailwind 4, `mssql`, TypeScript.
