import express from "express";
import db from "#db/client";
import requireUser from "#middleware/requireUser";

const router = express.Router();
const channels = ["lounge", "learning", "markets", "guilds"];
router.get("/activity", async (req,res,next) => {
  try {
    const {rows:[stats]} = await db.query(`SELECT
      (SELECT COUNT(DISTINCT author_id)::int FROM academy_posts WHERE created_at > NOW() - INTERVAL '7 days') AS explorers,
      (SELECT COUNT(*)::int FROM academy_posts WHERE created_at > NOW() - INTERVAL '7 days') AS posts,
      (SELECT COUNT(*)::int FROM academy_reactions r JOIN academy_posts p ON p.id=r.post_id
        WHERE p.created_at > NOW() - INTERVAL '7 days') AS reactions`);
    res.send(stats);
  } catch(e) {next(e);}
});
router.use(requireUser);
const validId = id => /^[1-9]\d{0,9}$/.test(id) && Number(id) <= 2147483647;

router.get("/people", async (req, res, next) => {
  const q = String(req.query.q || "").trim().slice(0, 40);
  if (q.length < 2) return res.send([]);
  try {
    const { rows } = await db.query(`
      SELECT u.id,u.username,u.avatar_key,
        CASE WHEN f.status='accepted' THEN 'friends'
          WHEN f.requester_id=$1 THEN 'sent'
          WHEN f.recipient_id=$1 THEN 'received' ELSE 'none' END AS relationship
      FROM users u LEFT JOIN academy_friendships f
        ON (f.requester_id=$1 AND f.recipient_id=u.id)
        OR (f.recipient_id=$1 AND f.requester_id=u.id)
      WHERE u.id<>$1 AND strpos(lower(u.username),lower($2))>0
      ORDER BY u.username LIMIT 20
    `, [req.user.id, q]);
    res.send(rows);
  } catch (e) { next(e); }
});
router.get("/friends", async (req, res, next) => {
  try {
    const { rows } = await db.query(`
      SELECT u.id,u.username,u.avatar_key,f.status,
        CASE WHEN f.status='accepted' THEN 'friends'
          WHEN f.requester_id=$1 THEN 'sent' ELSE 'received' END AS relationship
      FROM academy_friendships f JOIN users u
        ON u.id=CASE WHEN f.requester_id=$1 THEN f.recipient_id ELSE f.requester_id END
      WHERE f.requester_id=$1 OR f.recipient_id=$1 ORDER BY f.created_at DESC
    `, [req.user.id]);
    res.send(rows);
  } catch (e) { next(e); }
});
router.post("/friends/:id", async (req, res, next) => {
  const id = req.params.id, me = req.user.id, action = req.body?.action;
  if (!validId(id) || Number(id) === me) return res.status(400).send("Choose another learner.");
  try {
    if (action === "request") {
      const result = await db.query(`
        INSERT INTO academy_friendships(requester_id,recipient_id)
        SELECT $1,id FROM users WHERE id=$2
        ON CONFLICT DO NOTHING RETURNING requester_id
      `, [me,id]);
      if (!result.rowCount) return res.status(409).send("Player unavailable or request already exists.");
    } else if (action === "accept") {
      const result = await db.query(`UPDATE academy_friendships SET status='accepted'
        WHERE requester_id=$2 AND recipient_id=$1 AND status='pending' RETURNING requester_id`, [me,id]);
      if (!result.rowCount) return res.status(404).send("Request not found.");
    } else if (action === "remove") {
      const result = await db.query(`DELETE FROM academy_friendships WHERE
        (requester_id=$1 AND recipient_id=$2) OR (recipient_id=$1 AND requester_id=$2)`, [me,id]);
      if (!result.rowCount) return res.status(404).send("Connection not found.");
    } else return res.status(400).send("Unknown action.");
    res.sendStatus(204);
  } catch (e) { next(e); }
});
router.get("/posts", async (req, res, next) => {
  const channel = String(req.query.channel || "lounge");
  if (!channels.includes(channel)) return res.status(400).send("Unknown channel.");
  try {
    const { rows } = await db.query(`
      SELECT p.id,p.body,p.created_at,u.id AS author_id,u.username,u.avatar_key,
        (SELECT count(*)::int FROM academy_reactions r WHERE r.post_id=p.id) AS likes,
        EXISTS(SELECT 1 FROM academy_reactions r WHERE r.post_id=p.id AND r.user_id=$1) AS liked
      FROM academy_posts p JOIN users u ON u.id=p.author_id
      WHERE p.channel=$2 ORDER BY p.created_at DESC,p.id DESC LIMIT 50
    `, [req.user.id,channel]);
    res.send(rows);
  } catch (e) { next(e); }
});
router.post("/posts", async (req, res, next) => {
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  const channel = req.body?.channel;
  if (!channels.includes(channel) || !body || body.length > 800)
    return res.status(400).send("Choose a channel and write up to 800 characters.");
  try {
    const { rows:[count] } = await db.query(`SELECT count(*)::int AS n FROM academy_posts
      WHERE author_id=$1 AND created_at>NOW()-INTERVAL '1 minute'`, [req.user.id]);
    if (count.n >= 5) return res.status(429).send("Please wait a minute before posting again.");
    const { rows:[post] } = await db.query(`INSERT INTO academy_posts(author_id,channel,body)
      VALUES($1,$2,$3) RETURNING id`, [req.user.id,channel,body]);
    res.status(201).send(post);
  } catch (e) { next(e); }
});
router.delete("/posts/:id", async (req, res, next) => {
  if (!validId(req.params.id)) return res.sendStatus(404);
  try {
    const r = await db.query("DELETE FROM academy_posts WHERE id=$1 AND author_id=$2", [req.params.id,req.user.id]);
    if (!r.rowCount) return res.sendStatus(404);
    res.sendStatus(204);
  } catch (e) { next(e); }
});
router.post("/posts/:id/like", async (req, res, next) => {
  if (!validId(req.params.id) || typeof req.body?.liked !== "boolean") return res.sendStatus(400);
  try {
    if (req.body.liked) {
      const r = await db.query(`INSERT INTO academy_reactions(post_id,user_id)
        SELECT id,$2 FROM academy_posts WHERE id=$1 ON CONFLICT DO NOTHING RETURNING post_id`, [req.params.id,req.user.id]);
      if (!r.rowCount) {
        const exists = await db.query("SELECT 1 FROM academy_posts WHERE id=$1", [req.params.id]);
        if (!exists.rowCount) return res.sendStatus(404);
      }
    } else await db.query("DELETE FROM academy_reactions WHERE post_id=$1 AND user_id=$2", [req.params.id,req.user.id]);
    res.sendStatus(204);
  } catch (e) { next(e); }
});
export default router;
