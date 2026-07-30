import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";
import { canvas } from "./config.js";

function getDirectory(argv: string[]): string {
  const index = argv.indexOf("--dir");
  if (index === -1 || !argv[index + 1]) {
    throw new Error("Usage: npm run verify -- --dir output/topic-name");
  }
  return path.resolve(argv[index + 1]);
}

async function main(): Promise<void> {
  const directory = getDirectory(process.argv.slice(2));
  const entries = await fs.readdir(directory);
  const slides = entries
    .filter((name) => /^\d+\.png$/.test(name))
    .sort((a, b) => Number.parseInt(a) - Number.parseInt(b));

  if (slides.length < 4) throw new Error("A carousel must contain at least four numbered PNG slides.");
  slides.forEach((name, index) => {
    if (name !== `${index + 1}.png`) throw new Error(`Slide sequence is not contiguous at ${name}.`);
  });

  for (const slide of slides) {
    const metadata = await sharp(path.join(directory, slide)).metadata();
    if (metadata.width !== canvas.width || metadata.height !== canvas.height) {
      throw new Error(`${slide} is ${metadata.width}x${metadata.height}; expected ${canvas.width}x${canvas.height}.`);
    }
    if (metadata.format !== "png") throw new Error(`${slide} is not a PNG file.`);
  }

  const caption = (await fs.readFile(path.join(directory, "caption.txt"), "utf8")).trim();
  if (caption.length < 80) throw new Error("caption.txt is missing or too short.");

  const warningsPath = path.join(directory, "warnings.txt");
  try {
    const warnings = (await fs.readFile(warningsPath, "utf8")).trim();
    if (warnings) throw new Error(`Generation completed with warnings:\n${warnings}`);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
  }

  console.log(`Verified ${slides.length} sequential ${canvas.width}x${canvas.height} PNG slides and caption.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
