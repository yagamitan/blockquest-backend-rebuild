import { publicProfile } from "#utils/rpg";
import db from "#db/client";

const playerStats = `
  WITH stats AS (
    SELECT u.id, u.username,
      COUNT(p.id) FILTER (WHERE p.completed)::int AS completed,
      (COUNT(p.id) FILTER (WHERE p.completed) * 100 + COALESCE((SELECT SUM(xp) FROM world_rewards WHERE user_id=u.id),0))::int AS xp
    FROM users u
    LEFT JOIN user_progress p ON p.user_id = u.id
    GROUP BY u.id
  ), ranked AS (
    SELECT *, DENSE_RANK() OVER (ORDER BY xp DESC)::int AS rank
    FROM stats
  )
`;

export async function getLeaderboard() {
  const { rows } = await db.query(
    playerStats + ` SELECT r.username, r.completed, r.xp, r.rank, u.avatar_key, u.avatar_data, u.rpg_profile,
    COALESCE((SELECT json_agg(json_build_object('slot',c.slot,'item_key',c.item_key))
      FROM user_cosmetics c WHERE c.user_id=r.id AND c.equipped),'[]'::json) AS equipped
    FROM ranked r JOIN users u ON u.id=r.id ORDER BY r.xp DESC, r.username LIMIT 20`
  );
  return rows.map(({rpg_profile, ...player}) => ({...player, rpg:publicProfile(rpg_profile)}));
}

export async function getPlayerStats(id) {
  const { rows: [player] } = await db.query(
    playerStats + " SELECT username, completed, xp, rank FROM ranked WHERE id = $1", [id]
  );
  return player;
}

