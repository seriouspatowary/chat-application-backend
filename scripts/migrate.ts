import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pool } from "../src/config/database.js";

async function migrate(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const migrationsDir = resolve(
      process.cwd(),
      "migrations"
    );

    const files = (await readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const filename of files) {
      const sql = await readFile(
        resolve(migrationsDir, filename),
        "utf8"
      );

      await client.query("BEGIN");

      try {
        await client.query(
          "SELECT pg_advisory_xact_lock(308001)"
        );

        const existing = await client.query(
          `SELECT 1 FROM schema_migrations
           WHERE filename = $1`,
          [filename]
        );

        if (existing.rows.length > 0) {
          await client.query("COMMIT");
          console.log(`Skipped: ${filename}`);
          continue;
        }

        await client.query(sql);

        await client.query(
          `INSERT INTO schema_migrations (filename)
           VALUES ($1)`,
          [filename]
        );

        await client.query("COMMIT");

        console.log(`Migrated: ${filename}`);
      } catch (error: unknown) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log("All migrations completed successfully");
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  try {
    await migrate();
  } catch (error: unknown) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();