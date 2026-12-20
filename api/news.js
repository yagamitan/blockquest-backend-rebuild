import { getLiveNews } from "#utils/live-news";
import express from "express";
import requireUser from "#middleware/requireUser";
import { deleteNews, listNews, saveNews } from "#db/queries/explorer-platform";

const router = express.Router();
function requireAdmin(req, res, next) {
  if (!req.user?.is_admin) return res.status(403).send("Administrator access required.");
  next();
}
function parseArticle(body) {
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const summary = typeof body?.summary === "string" ? body.summary.trim() : "";
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  const source = typeof body?.source === "string" ? body.source.trim() : "";
  if (!title || title.length > 160 || !summary || summary.length > 400 || !text || text.length > 20000 ||
      typeof body?.published !== "boolean" || source.length > 2000) return null;
  if (source) {
    try { if (new URL(source).protocol !== "https:") return null; } catch { return null; }
  }
  return { title, summary, body: text, source: source || null, published: body.published };
}
router.get("/live", async (req,res) => res.send(await getLiveNews()));
router.get("/", async (req, res, next) => {
  try { res.send(await listNews()); } catch (error) { next(error); }
});
router.get("/manage", requireUser, requireAdmin, async (req, res, next) => {
  try { res.send(await listNews(true)); } catch (error) { next(error); }
});
router.post("/manage", requireUser, requireAdmin, async (req, res, next) => {
  const article = parseArticle(req.body);
  if (!article) return res.status(400).send("Check the title, summary, body and HTTPS source.");
  try { res.status(201).send(await saveNews(null, article)); } catch (error) { next(error); }
});
router.put("/manage/:id", requireUser, requireAdmin, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).send("Invalid article ID.");
  const article = parseArticle(req.body);
  if (!article) return res.status(400).send("Check the title, summary, body and HTTPS source.");
  try {
    const result = await saveNews(req.params.id, article);
    if (!result) return res.status(404).send("Article not found.");
    res.send(result);
  } catch (error) { next(error); }
});
router.delete("/manage/:id", requireUser, requireAdmin, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).send("Invalid article ID.");
  try {
    if (!await deleteNews(req.params.id)) return res.status(404).send("Article not found.");
    res.sendStatus(204);
  } catch (error) { next(error); }
});
export default router;
