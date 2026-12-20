import express from "express";
import requireUser from "#middleware/requireUser";
import db from "#db/client";

const router = express.Router();
router.use(requireUser);
router.use((req, res, next) => req.user.is_admin ? next() : res.status(403).send("Administrator access required."));

router.get("/lessons", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT id, title, category, path_key, lesson_order FROM lessons ORDER BY lesson_order");
    res.send(rows);
  } catch (error) { next(error); }
});

router.get("/lessons/:id", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).send("Invalid lesson ID.");
  try {
    const { rows: [lesson] } = await db.query("SELECT * FROM lessons WHERE id=$1", [req.params.id]);
    if (!lesson) return res.status(404).send("Lesson not found.");
    const { rows: questions } = await db.query("SELECT * FROM quiz_questions WHERE lesson_id=$1 ORDER BY question_order", [lesson.id]);
    res.send({ ...lesson, questions });
  } catch (error) { next(error); }
});

router.put("/lessons/:id", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).send("Invalid lesson ID.");
  const { title, category, summary, content, questions } = req.body ?? {};
  const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
  if (!text(title, 160) || !text(category, 100) || !text(summary, 400) || !text(content, 60000) ||
      !Array.isArray(questions) || questions.length !== 10 ||
      questions.some((q) => !q || !Number.isSafeInteger(q.id) || !text(q.prompt, 1000) ||
        !text(q.option_a, 500) || !text(q.option_b, 500) || !text(q.option_c, 500) ||
        !["A","B","C"].includes(q.correct_option) || !text(q.explanation, 1000)) ||
      new Set(questions.map((q) => q.id)).size !== 10) {
    return res.status(400).send("Check lesson fields and all ten questions.");
  }
  try {
    const { rows } = await db.query(`
      WITH valid AS (
        SELECT COUNT(*) = 10 AS ok FROM quiz_questions
        WHERE lesson_id=$1 AND id IN (SELECT id FROM jsonb_to_recordset($6::jsonb) AS q(id integer))
      ), updated AS (
        UPDATE lessons SET title=$2, category=$3, summary=$4, content=$5
        WHERE id=$1 AND (SELECT ok FROM valid) RETURNING id
      )
      UPDATE quiz_questions q SET prompt=v.prompt, option_a=v.option_a, option_b=v.option_b,
        option_c=v.option_c, correct_option=v.correct_option, explanation=v.explanation
      FROM jsonb_to_recordset($6::jsonb) AS v(id integer, prompt text, option_a text, option_b text,
        option_c text, correct_option text, explanation text)
      WHERE q.id=v.id AND q.lesson_id IN (SELECT id FROM updated) RETURNING q.id
    `, [req.params.id, title, category, summary, content, JSON.stringify(questions)]);
    if (rows.length !== 10) return res.status(404).send("Lesson or questions not found.");
    res.send({ saved: true });
  } catch (error) { next(error); }
});
export default router;
