import express from "express";
import { createUser, getUserByUsernameAndPassword } from "#db/queries/users";
import requireBody from "#middleware/requireBody";
import { createToken } from "#utils/jwt";

const router = express.Router();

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
