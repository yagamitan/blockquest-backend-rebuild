import assert from "node:assert/strict";
import db from "#db/client";
import { buyItem, equipItem, getShopState, getEquippedItems, shopItems } from "#db/queries/shop";
import { getOrCreateOAuthUser, issueLoginCode, consumeLoginCode } from "#db/queries/oauth";

await db.connect();
await db.query("BEGIN");
try {
  const { rows: [lesson1, lesson2] } = await db.query("SELECT id FROM lessons ORDER BY lesson_order LIMIT 2");
  assert(lesson1 && lesson2, "Two lessons are needed for this smoke test.");
  const subject = "smoke-" + Date.now();
  const userId = await getOrCreateOAuthUser("google", subject);
  assert.equal(await getOrCreateOAuthUser("google", subject), userId);
  await db.query(
    "INSERT INTO user_progress (user_id, lesson_id, completed) VALUES ($1,$2,true),($1,$3,true)",
    [userId, lesson1.id, lesson2.id]
  );
  assert.equal((await getShopState(userId)).balance, 200);
  assert(await buyItem(userId, shopItems[0]));
  assert.equal(await buyItem(userId, shopItems[0]), undefined);
  assert(await buyItem(userId, shopItems[1]));
  assert.equal((await getShopState(userId)).balance, 0);
  assert(await equipItem(userId, shopItems[0]));
  assert(await equipItem(userId, shopItems[1]));
  const equipped = await getEquippedItems(userId);
  assert.equal(equipped.length, 1);
  assert.equal(equipped[0].item_key, shopItems[1].key);
  const code = await issueLoginCode(userId);
  assert.equal(await consumeLoginCode(code), userId);
  assert.equal(await consumeLoginCode(code), undefined);
  console.log("Feature database smoke test passed.");
} finally {
  await db.query("ROLLBACK");
  await db.end();
}
