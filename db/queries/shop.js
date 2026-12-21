import db from "#db/client";

export const shopItems = [
  { key: "bronze-frame", name: "Bronze Explorer Frame", slot: "frame", cost: 50, art: 0, rarity: "Common", description: "A weathered bronze frame for a new explorer." },
  { key: "teal-frame", name: "Teal Circuit Frame", slot: "frame", cost: 150, art: 1, rarity: "Rare", description: "A glowing circuit frame from the network district." },
  { key: "gold-badge", name: "Golden Block Badge", slot: "badge", cost: 100, art: 2, rarity: "Rare", description: "A golden star for your explorer profile." },
  { key: "star-badge", name: "Night Navigator Badge", slot: "badge", cost: 200, art: 3, rarity: "Epic", description: "A moonlit badge for after-dark expeditions." },
  { key: "compass-badge", name: "Compass of Consensus", slot: "badge", cost: 120, art: 4, rarity: "Rare", description: "A compass inspired by the search for network agreement." },
  { key: "sapphire-frame", name: "Sapphire Sentinel Frame", slot: "frame", cost: 240, art: 5, rarity: "Epic", description: "Blue crystal armor for your profile portrait." },
  { key: "lantern-badge", name: "Lantern Keeper Badge", slot: "badge", cost: 80, art: 6, rarity: "Common", description: "Carry a little light into your next quest." },
  { key: "emerald-badge", name: "Emerald Circuit Badge", slot: "badge", cost: 160, art: 7, rarity: "Rare", description: "An emerald relic etched with network circuits." },
  { key: "celestial-frame", name: "Celestial Mage Frame", slot: "frame", cost: 300, art: 8, rarity: "Epic", description: "A violet celestial frame inspired by Mr. B." },

  {"key":"obsidian-frame","name":"Obsidian Vanguard Frame","slot":"frame","cost":350,"rarity":"Epic","description":"A dark volcanic frame with bright edges.","art":9},
  {"key":"aurora-frame","name":"Aurora Pathfinder Frame","slot":"frame","cost":400,"rarity":"Epic","description":"A northern glow for seasoned explorers.","art":10},
  {"key":"royal-frame","name":"Crown of Consensus","slot":"frame","cost":600,"rarity":"Legendary","description":"A luminous ceremonial frame.","art":11},
  {"key":"prism-badge","name":"Prism Protocol Badge","slot":"badge","cost":180,"rarity":"Rare","description":"A faceted shard of network light.","art":12},
  {"key":"phoenix-badge","name":"Phoenix Block Badge","slot":"badge","cost":350,"rarity":"Epic","description":"A fiery emblem of resilience.","art":13},
  {"key":"oracle-badge","name":"Oracle's Eye","slot":"badge","cost":400,"rarity":"Epic","description":"A mysterious eye from the observatory.","art":14},
  {"key":"crown-badge","name":"Genesis Crown","slot":"badge","cost":650,"rarity":"Legendary","description":"A rare crown for your collection.","art":15},
  {"key":"nova-badge","name":"Nova Circuit","slot":"badge","cost":500,"rarity":"Legendary","description":"A brilliant star from the network frontier.","art":16},
  {"key":"titan-badge","name":"Titan Ledger Seal","slot":"badge","cost":550,"rarity":"Legendary","description":"A monumental seal of the ledger.","art":17},
];

export async function getShopState(userId) {
  const { rows: [balance] } = await db.query(`
    SELECT u.coins_spent, u.is_admin,
      (COUNT(p.id) FILTER (WHERE p.completed) * 100 + COALESCE((SELECT SUM(coins) FROM daily_challenge_claims WHERE user_id = u.id), 0) + COALESCE((SELECT SUM(CASE mode WHEN 'challenge' THEN 15 ELSE 2 END) FROM training_sessions WHERE user_id=u.id AND rewarded),0) + COALESCE((SELECT COUNT(*) * 2 FROM arcade_sessions WHERE user_id = u.id AND rewarded), 0) + COALESCE((SELECT SUM(coins) FROM world_rewards WHERE user_id=u.id),0))::int AS earned
    FROM users u LEFT JOIN user_progress p ON p.user_id = u.id
    WHERE u.id = $1 GROUP BY u.id
  `, [userId]);
  const { rows: owned } = await db.query(
    "SELECT item_key, slot, equipped FROM user_cosmetics WHERE user_id = $1", [userId]
  );
  return { admin: balance.is_admin, balance: balance.earned - balance.coins_spent, earned: balance.earned, items: shopItems, owned };
}

export async function buyItem(userId, item) {
  const { rows } = await db.query(`
    WITH debit AS (
      UPDATE users SET coins_spent = CASE WHEN is_admin THEN coins_spent ELSE coins_spent + $2 END
      WHERE id = $1
        AND NOT EXISTS (SELECT 1 FROM user_cosmetics WHERE user_id = $1 AND item_key = $3)
        AND (is_admin OR coins_spent + $2 <= (
          SELECT COUNT(*) * 100 + COALESCE((SELECT SUM(coins) FROM world_rewards WHERE user_id=$1),0) + COALESCE((SELECT COUNT(*) * 2 FROM arcade_sessions WHERE user_id=$1 AND rewarded),0) + COALESCE((SELECT SUM(coins) FROM daily_challenge_claims WHERE user_id = $1), 0) + COALESCE((SELECT SUM(CASE mode WHEN 'challenge' THEN 15 ELSE 2 END) FROM training_sessions WHERE user_id=$1 AND rewarded),0) FROM user_progress WHERE user_id = $1 AND completed
        ))
      RETURNING id
    )
    INSERT INTO user_cosmetics (user_id, item_key, slot)
    SELECT id, $3, $4 FROM debit
    RETURNING item_key, slot, equipped
  `, [userId, item.cost, item.key, item.slot]);
  return rows[0];
}

export async function equipItem(userId, item) {
  const { rows } = await db.query(`
    WITH cleared AS (
      UPDATE user_cosmetics SET equipped = FALSE
      WHERE user_id = $1 AND slot = $2 AND item_key <> $3 AND equipped
        AND EXISTS (SELECT 1 FROM user_cosmetics WHERE user_id = $1 AND item_key = $3)
      RETURNING item_key
    )
    UPDATE user_cosmetics SET equipped = TRUE
    FROM (SELECT COUNT(*) FROM cleared) AS previous
    WHERE user_id = $1 AND item_key = $3
    RETURNING item_key, slot, equipped
  `, [userId, item.slot, item.key]);
  return rows[0];
}

export async function getEquippedItems(userId) {
  const { rows } = await db.query(
    "SELECT item_key, slot FROM user_cosmetics WHERE user_id = $1 AND equipped", [userId]
  );
  return rows;
}
