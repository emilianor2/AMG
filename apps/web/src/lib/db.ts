import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL ?? "postgres://amg:amg@localhost:5432/amg";

declare global {
  var __amgPool: Pool | undefined;
}

export const pool =
  global.__amgPool ??
  new Pool({
    connectionString,
  });

if (process.env.NODE_ENV !== "production") {
  global.__amgPool = pool;
}
