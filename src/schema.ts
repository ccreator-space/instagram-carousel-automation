import { z } from "zod";

export const poseNames = [
  "yukariGosterme",
  "sasirma",
  "sagiGosterme",
  "paraGoz",
  "telefonaBakma",
  "soluGosterme",
  "okIsareti",
] as const;

export const iconNames = [
  "spark",
  "clock",
  "bulb",
  "target",
  "chart",
  "check",
  "phone",
] as const;

export const contentSlideSchema = z.object({
  kicker: z.string().min(2).max(28),
  title: z.string().min(4).max(68),
  body: z.string().min(30).max(330),
  highlight: z.string().min(4).max(105).optional(),
  pexelsQuery: z.string().min(2).max(90),
});

export const carouselSchema = z.object({
  slug: z.string().min(2).max(80),
  topic: z.string().min(3).max(140),
  brand: z
    .object({
      username: z.string().min(2).max(32).default("poyraz_avsever"),
      displayName: z.string().min(2).max(42).default("Poyraz Avsever"),
      red: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#C9252D"),
    })
    .default({ username: "poyraz_avsever", displayName: "Poyraz Avsever", red: "#C9252D" }),
  cover: z.object({
    eyebrow: z.string().min(2).max(32),
    title: z.string().min(4).max(72),
    highlight: z.string().min(2).max(34),
    subtitle: z.string().min(8).max(125),
    pose: z.enum(poseNames),
    accentIcon: z.enum(iconNames),
  }),
  slides: z.array(contentSlideSchema).min(2).max(8),
  cta: z.object({
    eyebrow: z.string().min(2).max(32),
    title: z.string().min(4).max(70),
    body: z.string().min(15).max(170),
    buttonLabel: z.string().min(3).max(34),
  }),
  caption: z.string().min(80).max(2200),
});

export type CarouselManifest = z.infer<typeof carouselSchema>;
export type ContentSlide = z.infer<typeof contentSlideSchema>;
export type PoseName = (typeof poseNames)[number];
export type IconName = (typeof iconNames)[number];

export function parseManifest(input: unknown): CarouselManifest {
  return carouselSchema.parse(input);
}
