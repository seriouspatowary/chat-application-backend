import type { PoolClient } from "pg";
import { pool } from "../config/database.js";

export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();

  let releaseError: Error | undefined;

  try {
    await client.query("BEGIN");

    const result = await operation(client);

    await client.query("COMMIT");

    return result;
  } catch (error: unknown) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError: unknown) {
      releaseError =
        rollbackError instanceof Error
          ? rollbackError
          : new Error("Transaction rollback failed");
    }

    throw error;
  } finally {
    client.release(releaseError);
  }
}