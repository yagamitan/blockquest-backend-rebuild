import express from "express";
import requireUser from "#middleware/requireUser";
import { updateAvatar } from "#db/queries/explorer-platform";

const router = express.Router();
router.use(requireUser);
const presets = ["mr-b", "sean", "wendy", "nori"];

function validImage(value) {
  if (typeof value !== "string" || value.length > 900000) return false;
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 650000 || bytes.toString("base64") !== match[2]) return false;
  if (match[1] === "png") return bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (match[1] === "jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

router.patch("/avatar", async (req, res, next) => {
  const { key, data } = req.body ?? {};
  if (!presets.includes(key) && key !== "custom") return res.status(400).send("Invalid avatar.");
  if (key === "custom" && !validImage(data)) return res.status(400).send("Upload a valid PNG, JPEG or WebP image under 650 KB.");
  try {
    const avatar = await updateAvatar(req.user.id, key, key === "custom" ? data : null);
    if (!avatar) return res.status(404).send("Account not found.");
    res.send(avatar);
  } catch (error) { next(error); }
});
export default router;
