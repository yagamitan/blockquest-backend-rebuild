import { publicProfile } from "#utils/rpg";
import express from "express";
import { createUser, getUserByUsernameAndPassword, updateUsername } from "#db/queries/users";
import requireBody from "#middleware/requireBody";
import { createToken } from "#utils/jwt";

import requireUser from "#middleware/requireUser";
import { getEquippedItems } from "#db/queries/shop";
import { getLeaderboard, getPlayerStats } from "#db/queries/players";

const router = express.Router();

router.get("/me", requireUser, async (req, res, next) => {
  try {
    const player = await getPlayerStats(req.user.id);
    res.send({ ...player, is_admin: req.user.is_admin, avatar_key: req.user.avatar_key, avatar_data: req.user.avatar_data, rpg: publicProfile(req.user.rpg_profile), equipped: await getEquippedItems(req.user.id) });
  } catch (error) {
    next(error);
  }
});

router.patch("/me", requireUser, async (req, res, next) => {
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
    return res.status(400).send("Use 3–30 letters, numbers or underscores.");
  }
  try {
    const user = await updateUsername(req.user.id, username);
    if (!user) return res.status(404).send("Account not found.");
    res.send(user);
  } catch (error) {
    if (error.code === "23505") return res.status(409).send("That explorer name is already taken.");
    next(error);
  }
});
router.get("/leaderboard", requireUser, async (req, res, next) => {
  try {
    res.send(await getLeaderboard());
  } catch (error) {
    next(error);
  }
});

router
  .route("/register")
  .post(requireBody(["username", "password"]), async (req, res, next) => {
    const username = req.body.username.trim();
    const { password } = req.body;

    if (password.length < 8) {
      return res.status(400).send("Password must be at least 8 characters.");
    }

    try {
      const user = await createUser(username, password);

      const token = await createToken({ id: user.id });
      res.status(201).send(token);
    } catch (error) {
      next(error);
    }
  });

router
  .route("/login")
  .post(requireBody(["username", "password"]), async (req, res, next) => {
    const username = req.body.username.trim();
    const { password } = req.body;
    try {
      const user = await getUserByUsernameAndPassword(username, password);
      if (!user) return res.status(401).send("Invalid username or password.");

      const token = await createToken({ id: user.id });
      res.send(token);
    } catch (error) {
      next(error);
    }
  });

export default router;
