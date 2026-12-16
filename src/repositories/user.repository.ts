import { pool } from "../config/database.js";

export async function userExists(
  userId: string
): Promise<boolean> {
  const result = await pool.query<{
    exists: boolean;
  }>(
    `SELECT EXISTS (
      SELECT 1
      FROM users
      WHERE id = $1
    ) AS exists`,
    [userId]
  );

  return result.rows[0]?.exists ?? false;
}