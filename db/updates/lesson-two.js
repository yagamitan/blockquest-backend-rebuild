import { readFile } from "node:fs/promises";
import db from "#db/client";

export async function expandBlockchainLesson() {
  const extra = await readFile(new URL("../content/blockchain-extra.md", import.meta.url), "utf8");
  await db.query(
    "UPDATE lessons SET content = rtrim(content) || E'\\n\\n' || $1 WHERE lesson_order = 2 AND content NOT LIKE '%## Confirmations and finality%'",
    [extra.trim()]
  );
}
