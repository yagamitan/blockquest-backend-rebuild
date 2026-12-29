import db from "#db/client";

export async function getLessons() {
  const sql = `
    SELECT id, category, title, summary, lesson_order, path_key
    FROM lessons
    WHERE NOT archived
    ORDER BY lesson_order;
    `;

  const { rows: lessons } = await db.query(sql);
  return lessons;
}

export async function getLessonById(id) {
  const lessonSql = `
    SELECT id, category, title, summary, content, lesson_order, path_key
    FROM lessons
    WHERE id = $1 AND NOT archived;
  `;
  const {
    rows: [lesson],
  } = await db.query(lessonSql, [id]);

  if (!lesson) {
    return undefined;
  }
  const questionSql = `
    SELECT id, prompt, option_a, option_b, option_c, question_order
    FROM quiz_questions
    WHERE lesson_id = $1
    ORDER BY (question_order = 101) DESC, question_order
    LIMIT 10;
  `;

  const { rows: questions } = await db.query(questionSql, [id]);

  return { ...lesson, questions };
}

export async function getQuizAnswersByLessonId(lessonId) {
  const sql = `
    SELECT id, correct_option, explanation
    FROM quiz_questions
    WHERE lesson_id = $1
    ORDER BY (question_order = 101) DESC, question_order
    LIMIT 10;
    `;

  const { rows: answers } = await db.query(sql, [lessonId]);
  return answers;
}

export async function getUnfinishedPrerequisite(userId, lessonOrder) {
  const sql = `
    SELECT l.id, l.title
    FROM lessons l
    JOIN lessons target ON target.lesson_order = $2 AND target.path_key = l.path_key
    LEFT JOIN user_progress p ON p.lesson_id = l.id AND p.user_id = $1
    WHERE NOT l.archived AND NOT target.archived AND l.lesson_order < $2 AND p.completed IS DISTINCT FROM TRUE
    ORDER BY l.lesson_order
    LIMIT 1;
  `;
  const { rows: [lesson] } = await db.query(sql, [userId, lessonOrder]);
  return lesson;
}

export async function isFirstLessonInPath(lesson) {
  const sql = `SELECT id FROM lessons
    WHERE path_key = $1 AND NOT archived
    ORDER BY lesson_order, id LIMIT 1;`;
  const { rows: [first] } = await db.query(sql, [lesson.path_key]);
  return first?.id === lesson.id;
}
