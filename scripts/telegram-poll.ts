/**
 * Long-polling for local development (when webhook/HTTPS is unavailable).
 * Usage: npx tsx scripts/telegram-poll.ts
 */
import { handleTelegramUpdate } from "../src/lib/telegram-bot";

const token = process.env.TELEGRAM_BOT_TOKEN?.trim();

async function main() {
  if (!token) {
    console.error("TELEGRAM_BOT_TOKEN is missing");
    process.exit(1);
  }

  // Clear webhook so getUpdates works
  await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);

  let offset = 0;
  console.log("Telegram polling started. Open the bot and send /start");

  for (;;) {
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${token}/getUpdates?timeout=25&offset=${offset}`,
      );
      const data = (await res.json()) as {
        ok: boolean;
        result?: Array<{ update_id: number } & Record<string, unknown>>;
      };

      if (!data.ok || !data.result) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }

      for (const update of data.result) {
        offset = update.update_id + 1;
        await handleTelegramUpdate(update as never);
      }
    } catch (err) {
      console.error("poll error", err);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

main();
