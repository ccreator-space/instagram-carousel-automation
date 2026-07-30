import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { projectRoot } from "../src/config.js";
import { parseManifest } from "../src/schema.js";

test("example manifest is valid and produces a seven-slide carousel", async () => {
  const input = JSON.parse(await fs.readFile(path.join(projectRoot, "examples", "ai-time.json"), "utf8"));
  const manifest = parseManifest(input);
  assert.equal(manifest.slides.length + 2, 7);
  assert.equal(manifest.cover.pose, "telefonaBakma");
});

test("overlong cover titles are rejected before rendering", () => {
  const invalid = {
    slug: "invalid",
    topic: "A valid topic",
    cover: {
      eyebrow: "Test",
      title: "x".repeat(73),
      highlight: "Vurgu",
      subtitle: "Yeterince uzun bir alt başlık",
      pose: "sasirma",
      accentIcon: "spark"
    },
    slides: [
      { kicker: "Adım", title: "Başlık", body: "x".repeat(40), pexelsQuery: "work" },
      { kicker: "Adım", title: "Başlık", body: "x".repeat(40), pexelsQuery: "work" }
    ],
    cta: { eyebrow: "Son", title: "Başlık", body: "Yeterince uzun bir çağrı metni", buttonLabel: "Kaydet" },
    caption: "x".repeat(100)
  };
  assert.throws(() => parseManifest(invalid));
});
