import { readFile } from "node:fs/promises";
import db from "./client.js";

await db.connect();

try {
  const sql = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  await db.query(sql);
  console.log("Database schema created.");
} finally {
  await db.end();
}
