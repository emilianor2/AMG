import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Client } from "pg";

const databaseUrl = process.env.DATABASE_URL ?? "postgres://amg:amg@localhost:5432/amg";
const schemaPath = path.resolve(process.cwd(), "db/schema.sql");
const sql = fs.readFileSync(schemaPath, "utf8");

const client = new Client({ connectionString: databaseUrl });

try {
  await client.connect();
  await client.query(sql);
  console.log("Schema aplicado correctamente.");
} finally {
  await client.end();
}
