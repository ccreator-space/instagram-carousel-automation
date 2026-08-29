import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { projectRoot } from "./config.js";
import { slugify } from "./files.js";
import { fetchPhoto, type PhotoAsset } from "./pexels.js";
import { createPreview, renderCarousel } from "./render.js";
import { parseManifest } from "./schema.js";

type CliOptions = {
  input: string;
  outputRoot: string;
  offline: boolean;
};

function usage(): never {
  console.error("Usage: npm run generate -- --input examples/topic.json [--output output] [--offline]");
  process.exit(1);
}

function parseArguments(argv: string[]): CliOptions {
  let input = "";
  let outputRoot = path.join(projectRoot, "output");
  let offline = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--input") input = argv[++index] ?? "";
    else if (argument === "--output") outputRoot = path.resolve(argv[++index] ?? outputRoot);
    else if (argument === "--offline") offline = true;
    else usage();
  }

  if (!input) usage();
  return { input: path.resolve(input), outputRoot, offline };
}

async function main(): Promise<void> {
  const options = parseArguments(process.argv.slice(2));
  const raw = JSON.parse(await fs.readFile(options.input, "utf8"));
  const manifest = parseManifest(raw);
  const outputDirectory = path.join(options.outputRoot, slugify(manifest.slug || manifest.topic));
  const apiKey = process.env.PEXELS_API_KEY?.trim();
  const usedIds = new Set<number>();
  const photos: Array<PhotoAsset | undefined> = [];
  const warnings: string[] = [];

  await fs.mkdir(outputDirectory, { recursive: true });

  for (const slide of manifest.slides) {
    if (!slide.pexelsQuery) {
      photos.push(undefined);
      continue;
    }
    if (options.offline) {
      photos.push(undefined);
      continue;
    }
    if (!apiKey) {
      warnings.push("PEXELS_API_KEY is missing; branded fallback visuals were used.");
      photos.push(undefined);
      continue;
    }
    try {
      photos.push(await fetchPhoto(slide.pexelsQuery, { apiKey, usedIds }));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      warnings.push(`${slide.pexelsQuery}: ${message}`);
      photos.push(undefined);
    }
  }

  const slides = await renderCarousel(manifest, photos, outputDirectory);
  await createPreview(slides, path.join(outputDirectory, "preview.png"));
  await fs.writeFile(path.join(outputDirectory, "caption.txt"), `${manifest.caption.trim()}\n`);
  await fs.writeFile(
    path.join(outputDirectory, "credits.json"),
    JSON.stringify(
      photos.filter(Boolean).map((photo) => ({
        photographer: photo!.photographer,
        photographerUrl: photo!.photographerUrl,
        photoUrl: photo!.photoUrl,
        query: photo!.query,
        source: photo!.source,
      })),
      null,
      2,
    ),
  );
  await fs.writeFile(path.join(outputDirectory, "manifest.json"), JSON.stringify(manifest, null, 2));
  const warningsPath = path.join(outputDirectory, "warnings.txt");
  if (warnings.length) await fs.writeFile(warningsPath, `${warnings.join("\n")}\n`);
  else await fs.rm(warningsPath, { force: true });

  console.log(`Generated ${slides.length} slides in ${outputDirectory}`);
  if (warnings.length) console.warn(`${warnings.length} warning(s); see warnings.txt`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
