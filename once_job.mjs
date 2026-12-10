// Разовый будильник cron-job.org: в указанный день и время запустить publish.yml в режиме force.
//   node once_job.mjs "Алина: разово 11.12 11:00" 2026 12 11 11 0
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
for (const env of [join(here, ".env"), join(here, "..", "khl-reels", ".env")]) if (existsSync(env)) process.loadEnvFile(env);
const [title, y, mo, d, h, mi] = process.argv.slice(2);
const pad = (x) => String(x).padStart(2, "0");
const body = { job: {
  url: "https://api.github.com/repos/romandarkcox-hue/alina-reels/actions/workflows/publish.yml/dispatches",
  title, enabled: true, saveResponses: true, requestMethod: 1,
  schedule: { timezone: "Europe/Moscow", expiresAt: Number(`${y}${pad(mo)}${pad(d)}${pad(+h + 1)}0000`),
              hours: [+h], minutes: [+mi], mdays: [+d], months: [+mo], wdays: [-1] },
  extendedData: { headers: { Authorization: `Bearer ${process.env.ALINA_DISPATCH_TOKEN}`,
    Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: JSON.stringify({ ref: "main", inputs: { mode: "force" } }) },
  notification: { onFailure: true, onSuccess: false, onDisable: false } } };
const res = await fetch("https://api.cron-job.org/jobs", { method: "PUT",
  headers: { Authorization: `Bearer ${process.env.CRONJOB_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify(body) });
console.log(res.status, await res.text());
