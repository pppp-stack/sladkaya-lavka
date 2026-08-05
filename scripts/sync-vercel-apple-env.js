const fs = require("fs");
const { spawnSync } = require("child_process");

function parseEnv(file) {
  if (!fs.existsSync(file)) return {};
  const text = fs.readFileSync(file, "utf8");
  const map = {};
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const k = line.slice(0, i);
    let v = line.slice(i + 1);
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    v = v.replace(/\\n/g, "\n").replace(/\\r/g, "\r");
    map[k] = v;
  }
  return map;
}

function isUsable(v) {
  return Boolean(v) && !v.startsWith("[SE") && v !== "[SENSITIVE]";
}

const vercel = parseEnv(".env.vercel.production.pull");
const local = parseEnv(".env");

const values = {
  DATABASE_URL: vercel.DATABASE_URL,
  DATABASE_URL_UNPOOLED: vercel.DATABASE_URL_UNPOOLED,
  POSTGRES_PRISMA_URL: vercel.POSTGRES_PRISMA_URL,
  AUTH_SECRET: isUsable(vercel.AUTH_SECRET)
    ? vercel.AUTH_SECRET
    : local.AUTH_SECRET,
  NEXTAUTH_SECRET: isUsable(vercel.NEXTAUTH_SECRET)
    ? vercel.NEXTAUTH_SECRET
    : local.NEXTAUTH_SECRET || local.AUTH_SECRET,
  TELEGRAM_BOT_TOKEN: isUsable(vercel.TELEGRAM_BOT_TOKEN)
    ? vercel.TELEGRAM_BOT_TOKEN
    : local.TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID: isUsable(vercel.TELEGRAM_CHAT_ID)
    ? vercel.TELEGRAM_CHAT_ID
    : local.TELEGRAM_CHAT_ID,
  ADMIN_EMAIL: isUsable(vercel.ADMIN_EMAIL)
    ? vercel.ADMIN_EMAIL
    : local.ADMIN_EMAIL,
  NEXT_PUBLIC_SITE_THEME: "apple",
  NEXTAUTH_URL: "https://sladkaya-lavka-apple.vercel.app",
};

for (const [k, v] of Object.entries(values)) {
  console.log(k, v ? `len=${v.length} ok=${isUsable(v)}` : "MISSING");
}

function run(cmd, args, input) {
  const res = spawnSync(cmd, args, {
    input,
    encoding: "utf8",
    shell: true,
  });
  if (res.status !== 0) {
    console.error("FAIL", cmd, args.join(" "));
    console.error((res.stdout || "").slice(0, 400));
    console.error((res.stderr || "").slice(0, 400));
  }
  return res.status === 0;
}

if (process.argv[2] !== "push") {
  console.log("Dry-run only. Pass 'push' to write envs to linked Vercel project.");
  process.exit(0);
}

for (const [k, v] of Object.entries(values)) {
  if (!isUsable(v)) {
    console.log("SKIP", k);
    continue;
  }
  run("npx", ["vercel", "env", "rm", k, "production", "--yes"]);
  const ok = run("npx", ["vercel", "env", "add", k, "production"], v);
  console.log(ok ? `SET ${k}` : `FAIL ${k}`);
}
