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

export const slideLayouts = [
  "photo",
  "visual",
  "statement",
  "cards",
  "comparison",
  "steps",
  "stats",
  "chart",
  "table",
  "diagram",
] as const;

const contentItemSchema = z.object({
  title: z.string().min(1).max(42),
  body: z.string().min(2).max(145).optional(),
  value: z.string().min(1).max(24).optional(),
  amount: z.number().min(0).max(100).optional(),
  accent: z.boolean().default(false),
});

export const contentSlideSchema = z.object({
  layout: z.enum(slideLayouts).default("photo"),
  kicker: z.string().min(2).max(28).optional(),
  title: z.string().min(4).max(68).optional(),
  body: z.string().min(15).max(330).optional(),
  highlight: z.string().min(4).max(105).optional(),
  pexelsQuery: z.string().min(2).max(90).optional(),
  assetPath: z.string().min(3).max(180).optional(),
  assetFit: z.enum(["cover", "contain"]).default("cover"),
  items: z.array(contentItemSchema).min(2).max(6).optional(),
  tableHeaders: z.array(z.string().min(1).max(24)).min(2).max(3).optional(),
}).superRefine((slide, context) => {
  if (slide.layout === "visual") {
    if (!slide.pexelsQuery && !slide.assetPath) {
      context.addIssue({ code: "custom", message: "Visual slides require pexelsQuery or assetPath." });
    }
    return;
  }

  if (!slide.title) {
    context.addIssue({ code: "custom", message: `${slide.layout} slides require a title.` });
  }

  if (["cards", "comparison", "steps", "stats", "chart", "table", "diagram"].includes(slide.layout) && !slide.items) {
    context.addIssue({ code: "custom", message: `${slide.layout} slides require items.` });
  }

  if (slide.layout === "comparison" && slide.items?.length !== 2) {
    context.addIssue({ code: "custom", message: "Comparison slides require exactly two items." });
  }

  if (slide.layout === "table" && !slide.tableHeaders) {
    context.addIssue({ code: "custom", message: "Table slides require tableHeaders." });
  }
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
    pose: z.enum(poseNames).optional(),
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
export type SlideLayout = (typeof slideLayouts)[number];

export function parseManifest(input: unknown): CarouselManifest {
  return carouselSchema.parse(input);
}
