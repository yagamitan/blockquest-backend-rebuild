import express from "express";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import db from "#db/client";
import requireUser from "#middleware/requireUser";

const router = express.Router();
router.use(requireUser);
const games = ["hash", "memory", "route"];
function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function makeGame(game) {
  if (game === "hash") {
    const target = randomBytes(4).toString("hex").toUpperCase();
    const options = new Set([target]);
    while (options.size < 6) options.add(randomBytes(4).toString("hex").toUpperCase());
    const choices = shuffle([...options]);
    return { public: { target, options: choices }, answer: [choices.indexOf(target)] };
  }
  if (game === "memory") {
    const sequence = Array.from({ length: 4 }, () => randomInt(4));
    return { public: { sequence }, answer: sequence };
  }
  const pairs = shuffle([["BTC","Bitcoin"],["ETH","Ethereum"],["SOL","Solana"],["AVAX","Avalanche"]]).slice(0,3);
  const networks = shuffle(["Bitcoin","Ethereum","Solana","Avalanche"]);
  return { public: { assets: pairs.map(p => p[0]), networks }, answer: pairs.map(p => networks.indexOf(p[1])) };
}
router.post("/:game/start", async (req, res, next) => {
  const { game } = req.params;
  if (!games.includes(game)) return res.status(404).json({ message: "Unknown game." });
  const id = randomUUID(), round = makeGame(game);
  try {
    const { rows } = await db.query(`
      INSERT INTO arcade_sessions(user_id,day,game,session_id,answer,attempts)
      VALUES($1,(NOW() AT TIME ZONE 'UTC')::date,$2,$3,$4,1)
      ON CONFLICT(user_id,day,game) DO UPDATE SET
        session_id=EXCLUDED.session_id, answer=EXCLUDED.answer, active=TRUE,
        attempts=arcade_sessions.attempts+1
      WHERE arcade_sessions.attempts < 5 RETURNING attempts
    `, [req.user.id, game, id, JSON.stringify(round.answer)]);
    if (!rows.length) return res.status(429).json({ message: "Daily limit reached. Return after 00:00 UTC." });
    res.json({ id, ...round.public, attempts: rows[0].attempts });
  } catch (error) { next(error); }
});
router.post("/:game/submit", async (req, res, next) => {
  const { game } = req.params;
  const { session, answer } = req.body ?? {};
  if (!games.includes(game) || typeof session !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(session) ||
      !Array.isArray(answer) || answer.length > 4 || !answer.every(Number.isInteger)) {
    return res.status(400).json({ message: "Invalid submission." });
  }
  try {
    const { rows } = await db.query(`
      WITH prior AS (
        SELECT * FROM arcade_sessions WHERE user_id=$1 AND game=$2 AND session_id=$3
          AND active AND day=(NOW() AT TIME ZONE 'UTC')::date FOR UPDATE
      )
      UPDATE arcade_sessions a SET active=FALSE, rewarded=a.rewarded OR a.answer=$4::jsonb
      FROM prior p WHERE a.user_id=p.user_id AND a.day=p.day AND a.game=p.game
      RETURNING a.answer=$4::jsonb AS correct, (NOT p.rewarded AND a.answer=$4::jsonb) AS paid
    `, [req.user.id, game, session, JSON.stringify(answer)]);
    if (!rows.length) return res.status(409).json({ message: "Round expired. Start a new one." });
    res.json({ correct: rows[0].correct, reward: rows[0].paid ? 2 : 0 });
  } catch (error) { next(error); }
});
export default router;
