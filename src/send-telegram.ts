import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function getDirectory(argv: string[]): string {
  const index = argv.indexOf("--dir");
  if (index === -1 || !argv[index + 1]) {
    throw new Error("Usage: npm run telegram -- --dir output/topic-name");
  }
  return path.resolve(argv[index + 1]);
}

async function telegramRequest(token: string, method: string, form: FormData): Promise<void> {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    body: form,
  });
  const payload = (await response.json()) as { ok?: boolean; description?: string };
  if (!response.ok || !payload.ok) {
    throw new Error(payload.description ?? `Telegram ${method} failed (${response.status})`);
  }
}

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) throw new Error("TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set in .env");

  const directory = getDirectory(process.argv.slice(2));
  const entries = await fs.readdir(directory);
  const slides = entries
    .filter((name) => /^\d+\.png$/.test(name))
    .sort((a, b) => Number.parseInt(a) - Number.parseInt(b));
  if (!slides.length) throw new Error(`No numbered PNG slides found in ${directory}`);

  for (const slide of slides) {
    const form = new FormData();
    form.set("chat_id", chatId);
    form.set("caption", slide);
    form.set("document", new Blob([await fs.readFile(path.join(directory, slide))], { type: "image/png" }), slide);
    await telegramRequest(token, "sendDocument", form);
  }

  const captionPath = path.join(directory, "caption.txt");
  const caption = await fs.readFile(captionPath, "utf8");
  const form = new FormData();
  form.set("chat_id", chatId);
  form.set("text", caption);
  await telegramRequest(token, "sendMessage", form);
  console.log(`Sent ${slides.length} slides and caption to Telegram.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
