import "dotenv/config";
import sql from "mssql";

declare global {
  // eslint-disable-next-line no-var
  var __recepeSqlPool: sql.ConnectionPool | undefined;
}

function parseDatabaseName(connectionFragment: string): string | undefined {
  const m = connectionFragment.match(/Database\s*=\s*([^;]+)/i);
  return m?.[1]?.trim();
}

/** Normalize env: trim and accept "true", "1", "yes" (case-insensitive). */
function isLocalDbEnabled(): boolean {
  const v = process.env.SQL_LOCALDB?.trim().toLowerCase();
  return v === "true" || v === "1" || v === "yes";
}

/**
 * Transaction / Request must come from the same mssql entry point as ConnectionPool.
 * LocalDB uses `mssql/msnodesqlv8`; using default `sql.Transaction(msnodesqlv8Pool)` causes
 * "this._acquiredConnection.on is not a function".
 */
let sqlModulePromise: Promise<typeof sql> | null = null;

export function getSqlModule(): Promise<typeof sql> {
  if (!sqlModulePromise) {
    if (isLocalDbEnabled()) {
      sqlModulePromise = import("mssql/msnodesqlv8").then(
        (m) => (m.default ?? m) as typeof sql,
      );
    } else {
      sqlModulePromise = Promise.resolve(sql);
    }
  }
  return sqlModulePromise;
}

/**
 * Tedious (default mssql driver) does NOT support LocalDB — it tries to resolve
 * "(localdb)" as a hostname → ENOTFOUND. For LocalDB we use the msnodesqlv8
 * driver (Windows ODBC), which understands (localdb)\MSSQLLocalDB.
 */
async function createLocalDbPool(): Promise<sql.ConnectionPool> {
  const database = process.env.SQL_DATABASE?.trim() || "RecepeDb";
  const instance = process.env.SQL_LOCALDB_INSTANCE?.trim() || "MSSQLLocalDB";
  const driver =
    process.env.SQL_ODBC_DRIVER?.trim() || "ODBC Driver 17 for SQL Server";
  const connectionString = [
    `Driver={${driver}}`,
    `Server=(localdb)\\${instance}`,
    `Database=${database}`,
    "Trusted_Connection=Yes",
    "Encrypt=No",
  ].join(";");

  try {
    const msnodesql = await import("mssql/msnodesqlv8");
    const Sql = msnodesql.default ?? msnodesql;
    // msnodesqlv8 accepts config.connectionString (not in @types/mssql)
    const pool = new Sql.ConnectionPool({ connectionString } as never);
    pool.on("error", (err: Error) => {
      console.error("SQL pool error:", err);
      global.__recepeSqlPool = undefined;
    });
    await pool.connect();
    return pool as unknown as sql.ConnectionPool;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("Cannot find module") || msg.includes("msnodesqlv8")) {
      throw new Error(
        "LocalDB requires the msnodesqlv8 driver. Run: npm install msnodesqlv8 (Windows only).",
      );
    }
    if (msg.includes("Data source name not found") || msg.includes("IM002")) {
      throw new Error(
        "ODBC driver not found. Install 'ODBC Driver 17 for SQL Server' or 'ODBC Driver 18 for SQL Server' from Microsoft, then set SQL_ODBC_DRIVER in .env if needed (e.g. SQL_ODBC_DRIVER=ODBC Driver 18 for SQL Server).",
      );
    }
    throw err;
  }
}

function getPoolConfig(): string | sql.config {
  const raw = process.env.DATABASE_URL?.trim();
  const sqlDatabase = process.env.SQL_DATABASE?.trim() || "RecepeDb";
  const instance = process.env.SQL_LOCALDB_INSTANCE?.trim() || "MSSQLLocalDB";

  if (isLocalDbEnabled()) {
    return {
      server: `(localdb)\\${instance}`,
      database: sqlDatabase,
      options: {
        trustedConnection: true,
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
      },
    };
  }

  if (!raw) {
    throw new Error(
      "DATABASE_URL is missing. Copy .env.example to .env. For LocalDB, set SQL_LOCALDB=true and SQL_DATABASE=RecepeDb.",
    );
  }

  const looksLikeLocalDb =
    /\(localdb\)/i.test(raw) ||
    /^localdb$/i.test(raw) ||
    /localdb\\/i.test(raw);

  if (looksLikeLocalDb) {
    const db = parseDatabaseName(raw) || sqlDatabase;
    return {
      server: `(localdb)\\${instance}`,
      database: db,
      options: {
        trustedConnection: true,
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
      },
    };
  }

  return raw;
}

export async function getPool(): Promise<sql.ConnectionPool> {
  if (global.__recepeSqlPool?.connected) {
    return global.__recepeSqlPool;
  }

  if (isLocalDbEnabled()) {
    global.__recepeSqlPool = await createLocalDbPool();
    return global.__recepeSqlPool;
  }

  const pool = new sql.ConnectionPool(getPoolConfig());
  pool.on("error", (err) => {
    console.error("SQL pool error:", err);
    global.__recepeSqlPool = undefined;
  });
  await pool.connect();
  global.__recepeSqlPool = pool;
  return global.__recepeSqlPool;
}

export function isDatabaseConfigError(e: unknown): boolean {
  return (
    e instanceof Error &&
    (e.message.includes("DATABASE_URL") ||
      e.message.includes("Failed to connect") ||
      e.message.includes("ECONNREFUSED") ||
      e.message.includes("ENOTFOUND") ||
      e.message.includes("Login failed") ||
      e.message.includes("msnodesqlv8") ||
      e.message.includes("ODBC driver") ||
      e.message.includes("Data source name not found"))
  );
}
