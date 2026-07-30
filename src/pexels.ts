import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { cacheDirectory } from "./config.js";
import { pathExists } from "./files.js";

type PexelsSource = {
  original: string;
  large2x?: string;
  large?: string;
  landscape?: string;
};

type PexelsPhoto = {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  alt?: string;
  avg_color?: string;
  src: PexelsSource;
};

type PexelsSearchResponse = {
  photos: PexelsPhoto[];
};

export type PhotoAsset = {
  id: number;
  localPath: string;
  photographer: string;
  photographerUrl: string;
  photoUrl: string;
  alt: string;
  query: string;
  source: "Pexels";
};

type SearchOptions = {
  apiKey: string;
  usedIds: Set<number>;
};

function cacheKey(query: string): string {
  return crypto.createHash("sha1").update(query.toLowerCase()).digest("hex").slice(0, 16);
}

async function search(query: string, apiKey: string): Promise<PexelsPhoto[]> {
  await fs.mkdir(cacheDirectory, { recursive: true });
  const metadataPath = path.join(cacheDirectory, `search-${cacheKey(query)}.json`);

  if (await pathExists(metadataPath)) {
    const cached = JSON.parse(await fs.readFile(metadataPath, "utf8")) as PexelsSearchResponse;
    return cached.photos;
  }

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("orientation", "landscape");
  url.searchParams.set("size", "large");
  url.searchParams.set("locale", "en-US");
  url.searchParams.set("per_page", "15");

  const response = await fetch(url, {
    headers: { Authorization: apiKey },
  });

  if (!response.ok) {
    throw new Error(`Pexels search failed (${response.status} ${response.statusText})`);
  }

  const payload = (await response.json()) as PexelsSearchResponse;
  if (!payload.photos?.length) {
    throw new Error(`Pexels returned no photos for “${query}”`);
  }

  await fs.writeFile(metadataPath, JSON.stringify(payload, null, 2));
  return payload.photos;
}

export async function fetchPhoto(query: string, options: SearchOptions): Promise<PhotoAsset> {
  const photos = await search(query, options.apiKey);
  const eligible = photos.filter(
    (photo) =>
      !options.usedIds.has(photo.id) &&
      photo.width >= 1200 &&
      photo.width / Math.max(photo.height, 1) >= 1.2,
  );
  const photo = eligible[0] ?? photos.find((candidate) => !options.usedIds.has(candidate.id));

  if (!photo) {
    throw new Error(`No unused Pexels photo remained for “${query}”`);
  }

  options.usedIds.add(photo.id);
  const imageUrl = photo.src.large2x ?? photo.src.large ?? photo.src.landscape ?? photo.src.original;
  const extension = new URL(imageUrl).pathname.match(/\.(jpe?g|png|webp)$/i)?.[0] ?? ".jpg";
  const localPath = path.join(cacheDirectory, `photo-${photo.id}${extension}`);

  if (!(await pathExists(localPath))) {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Pexels image download failed (${response.status} ${response.statusText})`);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(localPath, bytes);
  }

  return {
    id: photo.id,
    localPath,
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
    photoUrl: photo.url,
    alt: photo.alt ?? query,
    query,
    source: "Pexels",
  };
}
