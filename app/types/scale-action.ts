import type { ScaledIngredientRow } from "~/types/recipe";

export type ScaleActionSuccess = {
  ok: true;
  scaleFactor: number;
  rows: ScaledIngredientRow[];
};

export type ScaleActionFail = { ok: false; error: string };

export type ScaleActionResponse = ScaleActionSuccess | ScaleActionFail;
