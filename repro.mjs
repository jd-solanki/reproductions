// Builds the app, fires its cron once under `wrangler dev --test-scheduled`,
// and fails when task b never logs "[task-b] done".
import { execSync, spawn } from "node:child_process";

const aThrows = process.env.A_THROWS ?? "true";
const port = 8799;
const base = `http://127.0.0.1:${port}`;

execSync("pnpm build", { stdio: "ignore" });

const wrangler = spawn(
  "pnpm",
  ["exec", "wrangler", "dev", "-c", ".output/server/wrangler.json", "--test-scheduled", "--port", String(port), "--var", `A_THROWS:${aThrows}`],
  { stdio: ["ignore", "pipe", "pipe"], detached: true },
);
let log = "";
wrangler.stdout.on("data", (d) => (log += d));
wrangler.stderr.on("data", (d) => (log += d));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  for (let i = 0; !log.includes("Ready on"); i++) {
    if (i > 60) throw new Error(`wrangler did not start:\n${log}`);
    await sleep(500);
  }
  const res = await fetch(`${base}/cdn-cgi/handler/scheduled?cron=${encodeURIComponent("0 0 * * *")}`);
  console.log(`A_THROWS=${aThrows}  scheduled handler -> ${res.status} ${await res.text()}`);
  // Task b needs 500 ms; give it six times that.
  await sleep(3000);
} finally {
  process.kill(-wrangler.pid, "SIGTERM");
}

const lines = log.replace(/\x1b\[[0-9;]*m/g, "").split("\n").filter((l) => /\[task-|ERROR\]/.test(l));
console.log(lines.join("\n"));

const bStarted = log.includes("[task-b] start");
const bDone = log.includes("[task-b] done");
if (bStarted && !bDone) {
  console.error("\nFAIL: task b started but never finished. Task a's error cut it off.");
  process.exit(1);
}
if (!bDone) {
  console.error("\nFAIL: task b never ran.");
  process.exit(1);
}
console.log("\nPASS: task b finished.");
