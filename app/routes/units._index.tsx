import { useActionData, useLoaderData, useNavigation } from "react-router";
import type { Route } from "./+types/units._index";
import { UnitsPage } from "~/components/units/UnitsPage";
import {
  createUnit,
  listUnits,
  updateUnit,
} from "~/server/units.repository.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Units | Recipe" }];
}

export async function loader() {
  try {
    const units = await listUnits();
    return { units, error: null as string | null };
  } catch (e) {
    return {
      units: [],
      error: e instanceof Error ? e.message : "Could not load units.",
    };
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "create");
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    return {
      success: false,
      error: "Unit name is required.",
      intent: intent === "update" ? ("update" as const) : ("create" as const),
      unitId: null as number | null,
    };
  }

  if (intent === "update") {
    const unitId = Number(formData.get("unitId"));
    if (!Number.isFinite(unitId) || unitId < 1) {
      return {
        success: false,
        error: "Invalid unit.",
        intent: "update" as const,
        unitId: null as number | null,
      };
    }
    try {
      await updateUnit(unitId, name);
      return {
        success: true,
        error: null as string | null,
        intent: "update" as const,
        unitId,
      };
    } catch (e) {
      return {
        success: false,
        error: e instanceof Error ? e.message : "Could not update unit.",
        intent: "update" as const,
        unitId,
      };
    }
  }

  try {
    await createUnit(name);
    return {
      success: true,
      error: null as string | null,
      intent: "create" as const,
      unitId: null as number | null,
    };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not add unit.",
      intent: "create" as const,
      unitId: null as number | null,
    };
  }
}

export default function UnitsIndexRoute() {
  const { units, error: loadError } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();

  return (
    <UnitsPage
      units={units}
      loadError={loadError}
      actionError={actionData?.error}
      actionSuccess={actionData?.success}
      actionIntent={actionData?.intent}
      updatedUnitId={
        actionData?.success && actionData?.intent === "update"
          ? actionData.unitId
          : null
      }
      isSubmitting={navigation.state === "submitting"}
    />
  );
}
