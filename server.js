import { seedExpandedMain } from "./db/updates/main-expansion.js";
import { seedWeb3Paths } from "./db/updates/web3-paths.js";
import { addMissingQuestPaths } from "./db/updates/learning-expansion.js";
import app from "#app";
import { enrichCourseNotes } from "./db/updates/course-notes.js";
import { seedDefiLessons } from "./db/updates/defi-lessons.js";
import { seedMainFoundations } from "./db/updates/main-foundations.js";
import db from "#db/client";
import { readFile } from "node:fs/promises";

const PORT = process.env.PORT ?? 3000;

await db.connect();
const { readdir } = await import("node:fs/promises");
const migrationDir = new URL("./db/migrations/", import.meta.url);
for (const name of (await readdir(migrationDir)).filter(name => name.endsWith(".sql")).sort()) {
  await db.query(await readFile(new URL(name, migrationDir), "utf8"));
}
const { expandBlockchainLesson } = await import("./db/updates/lesson-two.js");
await expandBlockchainLesson();
const { rows: newMain } = await db.query("SELECT lesson_order FROM lessons WHERE path_key = 'main' AND lesson_order IN (15, 16, 17)");
if (newMain.length < 3) await seedMainFoundations();
await seedDefiLessons();
await addMissingQuestPaths();
await enrichCourseNotes();
await db.query("BEGIN");
try {
  await db.query("SELECT pg_advisory_xact_lock(7342902)");
  await seedWeb3Paths();
  await seedExpandedMain();
  await db.query("COMMIT");
} catch (error) {
  await db.query("ROLLBACK");
  throw error;
}

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}...`);
});
