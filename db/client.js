import pg from "pg";

const options = { connectionString: process.env.DATABASE_URL };

// Need SSL for external database connection
if (
  process.env.NODE_ENV === "production" ||
  process.env.DATABASE_URL.includes("render.com")
) {
  options.ssl = { rejectUnauthorized: false };
}

const db = new pg.Client(options);
export default db;
