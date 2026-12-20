import express from "express";
import requireUser from "#middleware/requireUser";
import { buyItem, equipItem, getShopState, shopItems } from "#db/queries/shop";

const router = express.Router();
router.use(requireUser);

router.get("/", async (req, res, next) => {
  try {
    res.send(await getShopState(req.user.id));
  } catch (error) { next(error); }
});

router.post("/:key/buy", async (req, res, next) => {
  const item = shopItems.find((entry) => entry.key === req.params.key);
  if (!item) return res.status(404).send("Item not found.");
  try {
    const purchase = await buyItem(req.user.id, item);
    if (!purchase) return res.status(400).send("Already owned or not enough coins.");
    res.status(201).send(await getShopState(req.user.id));
  } catch (error) { next(error); }
});

router.post("/:key/equip", async (req, res, next) => {
  const item = shopItems.find((entry) => entry.key === req.params.key);
  if (!item) return res.status(404).send("Item not found.");
  try {
    const equipped = await equipItem(req.user.id, item);
    if (!equipped) return res.status(404).send("You do not own this item.");
    res.send(await getShopState(req.user.id));
  } catch (error) { next(error); }
});

export default router;
