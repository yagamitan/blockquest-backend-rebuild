import express from "express";
import requireUser from "#middleware/requireUser";
import { claimDailyChallenge, getDailyChallenge } from "#db/queries/daily";

const router = express.Router();
router.use(requireUser);

router.get("/", async (req, res, next) => {
  try { res.send(await getDailyChallenge(req.user.id)); }
  catch (error) { next(error); }
});

router.post("/claim", async (req, res, next) => {
  try {
    const result = await claimDailyChallenge(req.user.id, req.body?.day, req.body?.answers);
    res.status(result.status).send(result);
  } catch (error) { next(error); }
});

export default router;
