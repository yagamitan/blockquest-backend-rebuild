import { randomBytes } from "node:crypto";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import bcrypt from "bcrypt";
import db from "#db/client";

const url = new URL(process.env.DATABASE_URL);
if (url.hostname !== "127.0.0.1" || url.port !== "55432" || url.pathname !== "/blockquest_local") {
  throw new Error("This command only creates a local BlockQuest administrator.");
}
const file = join(homedir(), "Documents", "Codex", "BlockQuest-admin-credentials.txt");
const username = "blockquest_admin";
let password = randomBytes(24).toString("base64url");
await db.connect();
let createdFile = false;
try {
  const existing = await db.query("SELECT id FROM users WHERE username = $1", [username]);
  if (existing.rows.length) throw new Error("Administrator username already exists. No changes made.");
  try {
    const saved = await readFile(file, "utf8");
    const match = /^Username: blockquest_admin\r?\nPassword: ([A-Za-z0-9_-]{32})\r?\n?$/.exec(saved);
    if (!match) throw new Error("Existing credential file has an unexpected format.");
    password = match[1];
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await writeFile(file, "Username: " + username + "\nPassword: " + password + "\n", { flag: "wx", mode: 0o600 });
    createdFile = true;
  }
  const hash = await bcrypt.hash(password, 12);
  await db.query("INSERT INTO users (username, password, is_admin) VALUES ($1,$2,TRUE)", [username, hash]);
  createdFile = false;
  console.log("Local administrator created. Credentials saved to " + file);
} finally {
  if (createdFile) await unlink(file);
  await db.end();
}
