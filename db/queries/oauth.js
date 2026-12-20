import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcrypt";
import db from "#db/client";

const hashCode = (code) => createHash("sha256").update(code).digest("hex");

export async function getOrCreateOAuthUser(provider, subject) {
  const lookup = () => db.query(
    "SELECT user_id FROM oauth_identities WHERE provider = $1 AND subject = $2",
    [provider, subject]
  );
  const existing = (await lookup()).rows[0];
  if (existing) return existing.user_id;
  const username = provider + "_" + randomBytes(8).toString("hex");
  const password = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
  try {
    const { rows: [identity] } = await db.query(`
      WITH new_user AS (
        INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id
      )
      INSERT INTO oauth_identities (provider, subject, user_id)
      SELECT $3, $4, id FROM new_user RETURNING user_id;
    `, [username, password, provider, subject]);
    return identity.user_id;
  } catch (error) {
    if (error.code === "23505") {
      const raced = (await lookup()).rows[0];
      if (raced) return raced.user_id;
    }
    throw error;
  }
}

export async function issueLoginCode(userId) {
  const code = randomBytes(32).toString("base64url");
  await db.query("DELETE FROM oauth_login_codes WHERE expires_at <= NOW()");
  await db.query(
    "INSERT INTO oauth_login_codes (code_hash, user_id, expires_at) VALUES ($1, $2, NOW() + INTERVAL '2 minutes')",
    [hashCode(code), userId]
  );
  return code;
}

export async function consumeLoginCode(code) {
  const { rows: [record] } = await db.query(
    "DELETE FROM oauth_login_codes WHERE code_hash = $1 AND expires_at > NOW() RETURNING user_id",
    [hashCode(code)]
  );
  return record?.user_id;
}
