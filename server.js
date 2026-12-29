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
const { rows: newMain } = await db.query("SELECT id FROM lessons WHERE lesson_order = 15");
if (!newMain.length) await seedMainFoundations();
await seedDefiLessons();
await enrichCourseNotes();

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}...`);
});
