import { useCallback, useState } from "react";

export type IngredientFormRow = {
  key: string;
  ingredient: string;
  unit: string;
  amount: string;
};

function newKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useIngredientForm(initial: Omit<IngredientFormRow, "key">[]) {
  const [rows, setRows] = useState<IngredientFormRow[]>(() =>
    initial.map((r) => ({ ...r, key: newKey() })),
  );

  const addRow = useCallback(() => {
    setRows((prev) => [
      ...prev,
      { key: newKey(), ingredient: "", unit: "", amount: "" },
    ]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }, []);

  const updateRow = useCallback(
    (index: number, field: keyof Omit<IngredientFormRow, "key">, value: string) => {
      setRows((prev) =>
        prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
      );
    },
    [],
  );

  const toPayload = useCallback(() => {
    return rows
      .filter((r) => r.ingredient.trim() && r.unit.trim() && r.amount.trim())
      .map((r) => ({
        ingredient: r.ingredient.trim(),
        unit: r.unit.trim(),
        amount: Number(r.amount),
      }))
      .filter((r) => Number.isFinite(r.amount) && r.amount > 0);
  }, [rows]);

  return { rows, addRow, removeRow, updateRow, toPayload };
}
