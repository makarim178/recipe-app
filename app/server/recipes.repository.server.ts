import sql from "mssql";
import { getPool, getSqlModule } from "~/server/db.server";
import type {
  RecipeDetail,
  RecipeIngredient,
  RecipeStep,
  RecipeSummary,
} from "~/types/recipe";

function mapRecipeSummary(row: Record<string, unknown>): RecipeSummary {
  return {
    id: row.Id as number,
    title: row.Title as string,
    createdAt: (row.CreatedAt as Date).toISOString(),
  };
}

function mapIngredient(
  row: Record<string, unknown>,
  stepTitle: string,
): RecipeIngredient {
  return {
    id: row.Id as number,
    stepId: row.StepId as number,
    stepTitle,
    ingredient: row.Ingredient as string,
    unit: row.UnitName as string,
    unitId: row.UnitId as number,
    amount: Number(row.Amount),
  };
}

export async function listRecipes(): Promise<RecipeSummary[]> {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT Id, Title, CreatedAt
    FROM dbo.Recipes
    ORDER BY CreatedAt DESC
  `);
  return result.recordset.map(mapRecipeSummary);
}

export async function getRecipeById(recipeId: number): Promise<RecipeDetail | null> {
  const pool = await getPool();
  const r = await pool
    .request()
    .input("id", sql.Int, recipeId)
    .query(`SELECT Id, Title, CreatedAt FROM dbo.Recipes WHERE Id = @id`);
  if (r.recordset.length === 0) return null;
  const summary = mapRecipeSummary(r.recordset[0] as Record<string, unknown>);

  const stepsResult = await pool
    .request()
    .input("recipeId", sql.Int, recipeId)
    .query(
      `SELECT Id, RecipeId, StepOrder, Title
       FROM dbo.RecipeSteps WHERE RecipeId = @recipeId
       ORDER BY StepOrder, Id`,
    );

  const steps: RecipeStep[] = [];
  for (const stepRow of stepsResult.recordset as Record<string, unknown>[]) {
    const stepId = stepRow.Id as number;
    const stepTitle = stepRow.Title as string;
    const ing = await pool
      .request()
      .input("stepId", sql.Int, stepId)
      .query(
        `SELECT ri.Id, ri.StepId, ri.Ingredient, ri.UnitId, ri.Amount, u.Name AS UnitName
         FROM dbo.RecipeIngredients ri
         INNER JOIN dbo.Units u ON u.Id = ri.UnitId
         WHERE ri.StepId = @stepId
         ORDER BY ri.Id`,
      );
    steps.push({
      id: stepId,
      recipeId: stepRow.RecipeId as number,
      stepOrder: stepRow.StepOrder as number,
      title: stepTitle,
      ingredients: ing.recordset.map((row: Record<string, unknown>) =>
        mapIngredient(row, stepTitle),
      ),
    });
  }

  return { ...summary, steps };
}

export type NewIngredientInput = {
  ingredient: string;
  unitId: number;
  amount: number;
};

export type NewStepInput = {
  title: string;
  ingredients: NewIngredientInput[];
};

/** Validates and normalizes step payload from create/update forms. */
export function normalizeStepsInput(stepsInput: NewStepInput[]): NewStepInput[] {
  if (!stepsInput.length) throw new Error("Add at least one step.");

  const steps = stepsInput
    .map((s) => ({
      title: s.title.trim(),
      ingredients: (s.ingredients ?? []).filter(
        (row) =>
          row.ingredient?.trim() &&
          Number(row.unitId) > 0 &&
          Number(row.amount) > 0 &&
          Number.isFinite(Number(row.amount)),
      ),
    }))
    .filter((s) => s.title.length > 0);

  if (!steps.length) {
    throw new Error("Each step needs a title and at least one ingredient.");
  }
  for (const s of steps) {
    if (!s.ingredients.length) {
      throw new Error(`Step "${s.title}" needs at least one ingredient.`);
    }
  }
  return steps;
}

async function insertRecipeSteps(
  transaction: sql.Transaction,
  sqlMod: Awaited<ReturnType<typeof getSqlModule>>,
  recipeId: number,
  steps: NewStepInput[],
): Promise<void> {
  let order = 0;
  for (const step of steps) {
    const stepIns = await new sqlMod.Request(transaction)
      .input("recipeId", sqlMod.Int, recipeId)
      .input("stepOrder", sqlMod.Int, order++)
      .input("stepTitle", sqlMod.NVarChar(200), step.title)
      .query(
        `INSERT INTO dbo.RecipeSteps (RecipeId, StepOrder, Title)
         OUTPUT INSERTED.Id AS Id
         VALUES (@recipeId, @stepOrder, @stepTitle)`,
      );
    const stepId = stepIns.recordset[0].Id as number;

    for (const row of step.ingredients) {
      const name = row.ingredient.trim();
      const unitId = Number(row.unitId);
      const amt = Number(row.amount);
      if (!Number.isFinite(unitId) || unitId < 1) {
        throw new Error("Invalid unit selected.");
      }
      await new sqlMod.Request(transaction)
        .input("stepId", sqlMod.Int, stepId)
        .input("ingredient", sqlMod.NVarChar(150), name)
        .input("unitId", sqlMod.Int, unitId)
        .input("amount", sqlMod.Decimal(18, 6), amt)
        .query(
          `INSERT INTO dbo.RecipeIngredients (StepId, Ingredient, UnitId, Amount)
           VALUES (@stepId, @ingredient, @unitId, @amount)`,
        );
    }
  }
}

export async function createRecipe(
  title: string,
  stepsInput: NewStepInput[],
): Promise<number> {
  const trimmed = title.trim();
  if (!trimmed) throw new Error("Recipe title is required.");
  const steps = normalizeStepsInput(stepsInput);

  const pool = await getPool();
  const sqlMod = await getSqlModule();
  const transaction = new sqlMod.Transaction(pool);
  await transaction.begin();

  try {
    const ins = await new sqlMod.Request(transaction)
      .input("title", sqlMod.NVarChar(200), trimmed)
      .query(
        `INSERT INTO dbo.Recipes (Title) OUTPUT INSERTED.Id AS Id VALUES (@title)`,
      );
    const recipeId = ins.recordset[0].Id as number;

    await insertRecipeSteps(transaction, sqlMod, recipeId, steps);

    await transaction.commit();
    return recipeId;
  } catch (e) {
    await transaction.rollback();
    throw e;
  }
}

/**
 * Replaces title and all steps/ingredients. Old steps are removed (CASCADE deletes ingredients).
 */
export async function updateRecipe(
  recipeId: number,
  title: string,
  stepsInput: NewStepInput[],
): Promise<void> {
  const trimmed = title.trim();
  if (!trimmed) throw new Error("Recipe title is required.");
  if (!Number.isFinite(recipeId) || recipeId < 1) {
    throw new Error("Invalid recipe.");
  }
  const steps = normalizeStepsInput(stepsInput);

  const pool = await getPool();
  const sqlMod = await getSqlModule();
  const transaction = new sqlMod.Transaction(pool);
  await transaction.begin();

  try {
    const upd = await new sqlMod.Request(transaction)
      .input("id", sqlMod.Int, recipeId)
      .input("title", sqlMod.NVarChar(200), trimmed)
      .query(
        `UPDATE dbo.Recipes SET Title = @title WHERE Id = @id;
         SELECT @@ROWCOUNT AS Affected`,
      );
    const affected = upd.recordset[0]?.Affected as number;
    if (affected !== 1) {
      throw new Error("Recipe not found.");
    }

    await new sqlMod.Request(transaction)
      .input("recipeId", sqlMod.Int, recipeId)
      .query(`DELETE FROM dbo.RecipeSteps WHERE RecipeId = @recipeId`);

    await insertRecipeSteps(transaction, sqlMod, recipeId, steps);

    await transaction.commit();
  } catch (e) {
    await transaction.rollback();
    throw e;
  }
}
