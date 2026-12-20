import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createConnection } from "node:net";
import { join } from "node:path";
import { homedir } from "node:os";

if (!process.env.DATABASE_URL) process.exit(0);
const url = new URL(process.env.DATABASE_URL);
if (url.hostname !== "127.0.0.1" || url.port !== "55432") process.exit(0);
const data = join(homedir(), "Documents", "Codex", "BlockQuest-local-db", "data");
if (!existsSync(data)) {
  console.error("Local BlockQuest database directory was not found.");
  process.exit(1);
}
const running = await new Promise((resolve) => {
  const socket = createConnection({ host: "127.0.0.1", port: 55432 });
  socket.once("connect", () => { socket.destroy(); resolve(true); });
  socket.once("error", () => resolve(false));
});
if (!running) {
  const executable = process.env.PG_CTL_PATH || "C:\\Program Files\\PostgreSQL\\18\\bin\\pg_ctl.exe";
  const result = spawnSync(executable, [
    "-D", data, "-l", join(data, "startup.log"), "-o", "-h 127.0.0.1 -p 55432", "-w", "start",
  ], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
