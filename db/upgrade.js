import { seedExpandedMain } from "./updates/main-expansion.js";
import { seedWeb3Paths } from "./updates/web3-paths.js";
import { seedDefiLessons } from "./updates/defi-lessons.js";
import { seedMainFoundations } from "./updates/main-foundations.js";
import { enrichStories } from "./updates/story-enrichment.js";
import { seedLearningExpansion } from "./updates/learning-expansion.js";
import { seedBranchLessons } from "./updates/branch-lessons.js";
import { readFile } from "node:fs/promises";
import { seedTokenomicsLesson } from "./updates/tokenomics-lesson.js";
import db from "#db/client";
import { seedWalletLesson } from "./updates/wallet-lesson.js";

await db.connect();
await db.query(await readFile(new URL("./migrations/011-academy.sql", import.meta.url), "utf8"));
await db.query(await readFile(new URL("./migrations/010-world-arena.sql", import.meta.url), "utf8"));
await db.query(await readFile(new URL("./migrations/009-rpg.sql", import.meta.url), "utf8"));
try {
  const migration = await readFile(new URL("./migrations/004-coins.sql", import.meta.url), "utf8");
  await db.query(migration);
  const dailyMigration = await readFile(new URL("./migrations/005-daily-challenges.sql", import.meta.url), "utf8");
  await db.query(dailyMigration);
  await db.query(await readFile(new URL("./migrations/006-explorer-platform.sql", import.meta.url), "utf8"));
  const { rows: existing } = await db.query("SELECT lesson_order FROM lessons WHERE lesson_order IN (3,4)");
  if (!existing.some((row) => row.lesson_order === 3)) await seedWalletLesson();
  if (!existing.some((row) => row.lesson_order === 4)) await seedTokenomicsLesson();
  await seedBranchLessons(true);
  await db.query(await readFile(new URL("./migrations/007-training.sql", import.meta.url), "utf8"));
  await db.query(await readFile(new URL("./migrations/008-arcade.sql", import.meta.url), "utf8"));
  await db.query("BEGIN");
  try { await seedLearningExpansion(); await seedMainFoundations(); await seedDefiLessons(); await enrichStories(); await seedWeb3Paths(); await seedExpandedMain(); await db.query("COMMIT"); } catch (error) { await db.query("ROLLBACK"); throw error; }
  console.log("Coin balance and wallet lesson updated.");
} finally {
  await db.end();
}

