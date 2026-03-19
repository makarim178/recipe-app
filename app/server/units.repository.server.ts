import sql from "mssql";
import { getPool } from "~/server/db.server";
import type { Unit } from "~/types/unit";

function mapUnit(row: Record<string, unknown>): Unit {
  return {
    id: row.Id as number,
    name: row.Name as string,
  };
}

export async function listUnits(): Promise<Unit[]> {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT Id, Name FROM dbo.Units ORDER BY Name
  `);
  return result.recordset.map((row: Record<string, unknown>) => mapUnit(row));
}

export async function createUnit(name: string): Promise<number> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Unit name is required.");
  const pool = await getPool();

  const dup = await pool
    .request()
    .input("name", sql.NVarChar(50), trimmed)
    .query(`SELECT COUNT(*) AS C FROM dbo.Units WHERE Name = @name`);
  if (Number(dup.recordset[0]?.C ?? 0) > 0) {
    throw new Error("A unit with that name already exists.");
  }

  const result = await pool
    .request()
    .input("name", sql.NVarChar(50), trimmed)
    .query(
      `INSERT INTO dbo.Units (Name) OUTPUT INSERTED.Id AS Id VALUES (@name)`,
    );
  return result.recordset[0].Id as number;
}

export async function updateUnit(unitId: number, name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Unit name is required.");
  if (!Number.isFinite(unitId) || unitId < 1) {
    throw new Error("Invalid unit.");
  }
  const pool = await getPool();

  const dup = await pool
    .request()
    .input("name", sql.NVarChar(50), trimmed)
    .input("id", sql.Int, unitId)
    .query(
      `SELECT COUNT(*) AS C FROM dbo.Units WHERE Name = @name AND Id <> @id`,
    );
  const count = Number(dup.recordset[0]?.C ?? 0);
  if (count > 0) {
    throw new Error("A unit with that name already exists.");
  }

  const upd = await pool
    .request()
    .input("id", sql.Int, unitId)
    .input("name", sql.NVarChar(50), trimmed)
    .query(
      `UPDATE dbo.Units SET Name = @name WHERE Id = @id;
       SELECT @@ROWCOUNT AS Affected`,
    );
  const affected = upd.recordset[0]?.Affected as number;
  if (affected !== 1) {
    throw new Error("Unit not found.");
  }
}
