import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));

export const projectRoot = path.resolve(sourceDirectory, "..");
export const assetsDirectory = path.join(projectRoot, "assets");
export const posesDirectory = path.join(assetsDirectory, "pozlar");
export const profileImagePath = path.join(assetsDirectory, "pp.png");
export const cacheDirectory = path.join(projectRoot, "cache", "pexels");

export const canvas = {
  width: 1080,
  height: 1350,
  safe: 72,
} as const;

export const palette = {
  background: "#F7F3EE",
  paper: "#FFFDFC",
  ink: "#1D1B1A",
  muted: "#6E6965",
  line: "#DED7D0",
} as const;
