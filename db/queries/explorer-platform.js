import db from "#db/client";

export async function updateAvatar(userId, key, data) {
  const { rows: [user] } = await db.query(`
    UPDATE users SET avatar_key = $2, avatar_data = $3 WHERE id = $1
    RETURNING avatar_key, avatar_data
  `, [userId, key, data]);
  return user;
}

export async function listNews(includeDrafts = false) {
  const { rows } = await db.query(`
    SELECT id, title, summary, body, source_url, published, published_at, updated_at
    FROM news_articles WHERE published OR $1
    ORDER BY published_at DESC NULLS LAST, updated_at DESC
  `, [includeDrafts]);
  return rows;
}

export async function saveNews(id, article) {
  const { title, summary, body, source, published } = article;
  const values = [title, summary, body, source, published];
  const sql = id
    ? `UPDATE news_articles SET title=$1, summary=$2, body=$3, source_url=$4,
        published=$5, published_at=CASE WHEN $5 THEN COALESCE(published_at,NOW()) ELSE NULL END,
        updated_at=NOW() WHERE id=$6 RETURNING *`
    : `INSERT INTO news_articles (title, summary, body, source_url, published, published_at)
        VALUES ($1,$2,$3,$4,$5,CASE WHEN $5 THEN NOW() ELSE NULL END) RETURNING *`;
  if (id) values.push(id);
  const { rows: [row] } = await db.query(sql, values);
  return row;
}

export async function deleteNews(id) {
  const { rowCount } = await db.query("DELETE FROM news_articles WHERE id=$1", [id]);
  return rowCount > 0;
}
