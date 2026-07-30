/**
 * Register Telegram webhook.
 * Usage: npx tsx scripts/set-telegram-webhook.ts
 * Needs NEXTAUTH_URL or WEBHOOK_BASE_URL publicly reachable HTTPS.
 */
const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
const base =
  process.env.WEBHOOK_BASE_URL?.trim() ||
  process.env.NEXTAUTH_URL?.trim() ||
  "";
const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

async function main() {
  if (!token) {
    console.error("TELEGRAM_BOT_TOKEN is missing in .env");
    process.exit(1);
  }
  if (!base || base.includes("localhost")) {
    console.error(
      "Set WEBHOOK_BASE_URL to a public HTTPS URL (localhost won't work for Telegram).",
    );
    console.log(
      "For local dev you can use polling: npx tsx scripts/telegram-poll.ts",
    );
    process.exit(1);
  }

  const url = `${base.replace(/\/$/, "")}/api/telegram/webhook`;
  const body: Record<string, unknown> = {
    url,
    allowed_updates: ["message", "callback_query"],
  };
  if (secret) body.secret_token = secret;

  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  console.log(data);
  console.log("Webhook URL:", url);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
