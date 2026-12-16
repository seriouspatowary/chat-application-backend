import { pool } from "../src/config/database.js";

interface SeedUser {
  name: string;
  email: string;
}

const users: SeedUser[] = [
  {
    name: "Simanta",
    email: "simanta@gmail.com",
  },
  {
    name: "Rahul",
    email: "rahul@gmail.com",
  },
  {
    name: "Amit",
    email: "amit@gmail.com",
  },
  {
    name: "Priya",
    email: "priya@gmail.com",
  },
];

async function seed(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const user of users) {
      await client.query(
        `INSERT INTO users (name, email)
         VALUES ($1, $2)
         ON CONFLICT (email) DO NOTHING`,
        [user.name, user.email]
      );
    }

    await client.query("COMMIT");

    console.log("Users seeded successfully");

    const result = await client.query(
      `SELECT id, name, email
       FROM users
       ORDER BY created_at ASC`
    );

    console.table(result.rows);
  } catch (error: unknown) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function main(): Promise<void> {
  try {
    await seed();
  } catch (error: unknown) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();