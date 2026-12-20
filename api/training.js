import express from "express";
import requireUser from "#middleware/requireUser";
import { trainingState, submitTraining } from "#db/queries/training";
const router = express.Router();
router.use(requireUser);
router.param("mode", (req,res,next,mode) => ["challenge","practice"].includes(mode) ? next() : res.status(404).send("Unknown training mode."));
router.get("/:mode", async (req,res) => res.send(await trainingState(req.user.id,req.params.mode)));
router.post("/:mode/start", async (req,res) => res.send(await trainingState(req.user.id,req.params.mode,true)));
router.post("/:mode/submit", async (req,res) => {
  const result=await submitTraining(req.user.id,req.params.mode,req.body?.session,req.body?.answers);
  res.status(result.status).send(result);
});
export default router;
