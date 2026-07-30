import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import satori, { type Font } from "satori";
import sharp from "sharp";
import { canvas, palette, posesDirectory, profileImagePath, projectRoot } from "./config.js";
import { fileToDataUri } from "./files.js";
import type { CarouselManifest, ContentSlide, IconName, PoseName } from "./schema.js";
import type { PhotoAsset } from "./pexels.js";

type Brand = CarouselManifest["brand"];

type SharedAssets = {
  profile: string;
  pose: string;
  fonts: Font[];
};

const fontWeights = [400, 600, 700, 800, 900] as const;

export async function loadFonts(): Promise<Font[]> {
  const files: Record<(typeof fontWeights)[number], string> = {
    400: "Nunito-Regular.ttf",
    600: "Nunito-SemiBold.ttf",
    700: "Nunito-Bold.ttf",
    800: "Nunito-ExtraBold.ttf",
    900: "Nunito-Black.ttf",
  };
  return Promise.all(
    fontWeights.map(async (weight) => ({
      name: "Nunito",
      data: await fs.readFile(path.join(projectRoot, "assets", "fonts", files[weight])),
      weight,
      style: "normal" as const,
    })),
  );
}

function Pattern({ red }: { red: string }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", overflow: "hidden" }}>
      <svg width="1080" height="1350" viewBox="0 0 1080 1350">
        <g opacity="0.065" stroke={red} fill="none">
          <circle cx="970" cy="220" r="170" strokeWidth="42" />
          <circle cx="65" cy="1120" r="210" strokeWidth="2" strokeDasharray="9 18" />
          <path d="M820 45C935 90 1010 170 1065 290" strokeWidth="3" />
          <path d="M-10 1040C135 1005 235 1040 315 1140" strokeWidth="3" />
        </g>
        <g opacity="0.1" fill={red}>
          {Array.from({ length: 7 }).map((_, row) =>
            Array.from({ length: 6 }).map((__, col) => (
              <circle key={`${row}-${col}`} cx={78 + col * 24} cy={255 + row * 24} r="2.5" />
            )),
          )}
        </g>
      </svg>
    </div>
  );
}

function TopicIcon({ name, color }: { name: IconName; color: string }) {
  const common = { stroke: color, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<IconName, React.ReactNode[]> = {
    spark: [<path key="a" d="M32 5l5 16 16 5-16 5-5 16-5-16-16-5 16-5z" {...common} />, <path key="b" d="M53 45l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5z" {...common} />],
    clock: [<circle key="a" cx="36" cy="36" r="27" {...common} />, <path key="b" d="M36 20v17l12 8" {...common} />],
    bulb: [<path key="a" d="M23 45c-6-5-9-11-9-18a22 22 0 0144 0c0 7-3 13-9 18-3 3-4 6-4 9H27c0-3-1-6-4-9z" {...common} />, <path key="b" d="M27 61h18M30 68h12" {...common} />],
    target: [<circle key="a" cx="36" cy="36" r="27" {...common} />, <circle key="b" cx="36" cy="36" r="14" {...common} />, <path key="c" d="M36 36l24-24M51 12h9v9" {...common} />],
    chart: [<path key="a" d="M12 62V14M12 62h50" {...common} />, <path key="b" d="M20 51l12-15 10 8 18-23" {...common} />, <path key="c" d="M51 21h9v9" {...common} />],
    check: [<circle key="a" cx="36" cy="36" r="28" {...common} />, <path key="b" d="M22 36l9 9 20-21" {...common} />],
    phone: [<rect key="a" x="19" y="7" width="34" height="58" rx="7" {...common} />, <path key="b" d="M30 15h12M33 57h6" {...common} />],
  };

  return <svg width="72" height="72" viewBox="0 0 72 72">{paths[name]}</svg>;
}

function Arrow({ red }: { red: string }) {
  return (
    <div style={{ width: 62, height: 62, borderRadius: 31, border: `2px solid ${red}33`, background: `${red}10`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="30" height="30" viewBox="0 0 30 30">
        <path d="M5 15h18M17 8l7 7-7 7" stroke={red} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function SocialIcon({ type, red }: { type: "comment" | "bookmark" | "heart"; red: string }) {
  const stroke = type === "heart" ? red : palette.ink;
  const paths = {
    comment: <path d="M9 10.5C9 6.9 12 4 15.7 4h12.6C32 4 35 6.9 35 10.5v8.8c0 3.6-3 6.5-6.7 6.5h-7.4l-7.8 5.8 1.7-5.8C11.5 25.3 9 22.6 9 19.3z" />,
    bookmark: <path d="M12 5.5h20v30l-10-6.8-10 6.8z" />,
    heart: <path d="M22 35.5S7.5 27.4 7.5 15.9A8.4 8.4 0 0122 10a8.4 8.4 0 0114.5 5.9C36.5 27.4 22 35.5 22 35.5z" />,
  };

  return (
    <div style={{ width: 76, height: 76, borderRadius: 38, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${stroke}24`, background: type === "heart" ? `${red}0D` : palette.paper, boxShadow: "0 8px 22px rgba(48,31,24,.07)" }}>
      <svg width="48" height="48" viewBox="0 0 44 44" fill="none" stroke={stroke} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round">
        {paths[type]}
      </svg>
    </div>
  );
}

function Header({ profile, brand }: { profile: string; brand: Brand }) {
  return (
    <div style={{ position: "absolute", top: 64, left: 72, right: 72, height: 66, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <img src={profile} width={54} height={54} style={{ borderRadius: 27, objectFit: "cover", border: `2px solid ${brand.red}22` }} />
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.25, color: palette.ink }}>{brand.displayName}</div>
      </div>
      <Arrow red={brand.red} />
    </div>
  );
}

function Base({ brand, children }: { brand: Brand; children: React.ReactNode }) {
  return (
    <div style={{ position: "relative", width: canvas.width, height: canvas.height, display: "flex", background: palette.background, color: palette.ink, fontFamily: "Nunito", overflow: "hidden" }}>
      <Pattern red={brand.red} />
      {children}
    </div>
  );
}

function coverPhotoStyle(pose: PoseName): React.CSSProperties {
  const pointsLeft = pose === "soluGosterme";
  const pointsRight = pose === "sagiGosterme";
  if (pointsLeft) return { left: 380, width: 790, height: 790 };
  if (pointsRight) return { left: -90, width: 790, height: 790 };
  if (pose === "yukariGosterme") return { left: 390, width: 770, height: 770 };
  return { left: 350, width: 820, height: 820 };
}

function Cover({ manifest, assets }: { manifest: CarouselManifest; assets: SharedAssets }) {
  const { cover, brand } = manifest;
  const copyOnRight = cover.pose === "sagiGosterme";
  const copyLeft = copyOnRight ? 330 : 72;
  const copyWidth = copyOnRight ? 678 : 760;
  const photo = coverPhotoStyle(cover.pose);

  return (
    <Base brand={brand}>
      <Header profile={assets.profile} brand={brand} />
      <div style={{ position: "absolute", top: 230, left: copyLeft, width: copyWidth, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ fontSize: 76, lineHeight: 0.98, letterSpacing: -3.1, fontWeight: 900, color: palette.ink }}>
          {cover.title}
        </div>
        <div style={{ marginTop: 8, fontSize: 78, lineHeight: 1.02, letterSpacing: -3.1, fontWeight: 900, color: brand.red }}>
          {cover.highlight}
        </div>
        <div style={{ marginTop: 32, maxWidth: 700, fontSize: 35, lineHeight: 1.36, fontWeight: 600, color: palette.muted }}>
          {cover.subtitle}
        </div>
      </div>
      <div style={{ position: "absolute", top: 675, ...photo, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 650, height: 650, borderRadius: 325, background: `${brand.red}0D`, border: `2px solid ${brand.red}15` }} />
        <img src={assets.pose} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div style={{ position: "absolute", right: copyOnRight ? 480 : 70, bottom: 245, width: 126, height: 126, borderRadius: 32, display: "flex", alignItems: "center", justifyContent: "center", background: palette.paper, border: `2px solid ${brand.red}1F`, boxShadow: "0 18px 45px rgba(48,31,24,.12)", transform: "rotate(6deg)" }}>
        <TopicIcon name={cover.accentIcon} color={brand.red} />
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 58, fontSize: 20, fontWeight: 800, letterSpacing: 1.4, color: `${palette.ink}88` }}>
        KAYDIR VE DEVAM ET
      </div>
      <div style={{ position: "absolute", right: 72, bottom: 56, fontSize: 24, fontWeight: 900, color: brand.red }}>01</div>
    </Base>
  );
}

function FallbackVisual({ brand, icon }: { brand: Brand; icon: IconName }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(135deg, ${brand.red} 0%, #641118 100%)` }}>
      <div style={{ width: 170, height: 170, borderRadius: 45, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,.92)", transform: "rotate(-5deg)" }}>
        <TopicIcon name={icon} color={brand.red} />
      </div>
    </div>
  );
}

function ContentPage({
  slide,
  photo,
  manifest,
  profile,
  pageNumber,
}: {
  slide: ContentSlide;
  photo?: PhotoAsset;
  manifest: CarouselManifest;
  profile: string;
  pageNumber: number;
}) {
  const total = manifest.slides.length + 2;
  return (
    <Base brand={manifest.brand}>
      <Header profile={profile} brand={manifest.brand} />
      <div style={{ position: "absolute", top: 218, left: 72, right: 72, display: "flex", flexDirection: "column" }}>
        <div style={{ maxWidth: 936, fontSize: 58, lineHeight: 1.04, letterSpacing: -2.1, fontWeight: 900, color: palette.ink }}>
          {slide.title}
        </div>
        <div style={{ marginTop: 28, maxWidth: 936, fontSize: 35, lineHeight: 1.4, fontWeight: 600, color: palette.muted }}>
          {slide.body}
        </div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 748, height: 478, display: "flex", borderRadius: 34, overflow: "hidden", background: `${manifest.brand.red}12`, boxShadow: "0 18px 52px rgba(48,31,24,.12)" }}>
        {photo ? <img src={photo.localPath} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <FallbackVisual brand={manifest.brand} icon={manifest.cover.accentIcon} />}
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 53, display: "flex", fontSize: 18, fontWeight: 700, letterSpacing: 0.2, color: palette.muted }}>
        {photo ? `Pexels · ${photo.photographer}` : "Markalı yedek görsel"}
      </div>
      <div style={{ position: "absolute", right: 72, bottom: 48, display: "flex", alignItems: "baseline", color: manifest.brand.red }}>
        <span style={{ fontSize: 26, fontWeight: 900 }}>{String(pageNumber).padStart(2, "0")}</span>
        <span style={{ marginLeft: 6, fontSize: 18, fontWeight: 800, color: palette.muted }}>/ {String(total).padStart(2, "0")}</span>
      </div>
    </Base>
  );
}

function CtaPage({ manifest, profile }: { manifest: CarouselManifest; profile: string }) {
  return (
    <Base brand={manifest.brand}>
      <div style={{ position: "absolute", top: 260, left: 210, width: 660, height: 660, borderRadius: 330, border: `2px dashed ${manifest.brand.red}20` }} />
      <div style={{ position: "absolute", top: 330, left: 280, width: 520, height: 520, borderRadius: 260, background: `${manifest.brand.red}08` }} />
      <div style={{ position: "absolute", top: 340, left: 0, width: canvas.width, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <img src={profile} width={220} height={220} style={{ borderRadius: 110, objectFit: "cover", border: `8px solid ${palette.paper}`, boxShadow: "0 20px 50px rgba(48,31,24,.15)" }} />
        <div style={{ marginTop: 40, width: 900, fontSize: 66, lineHeight: 1.04, letterSpacing: -2.6, fontWeight: 900, color: palette.ink }}>{manifest.cta.title}</div>
        <div style={{ marginTop: 28, width: 790, fontSize: 35, lineHeight: 1.4, fontWeight: 600, color: palette.muted }}>{manifest.cta.body}</div>
        <div style={{ marginTop: 40, display: "flex", padding: "17px 30px", borderRadius: 999, background: manifest.brand.red, color: "#FFFFFF", fontSize: 25, fontWeight: 900, boxShadow: `0 14px 32px ${manifest.brand.red}33` }}>{manifest.cta.buttonLabel}</div>
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 50, display: "flex", fontSize: 24, fontWeight: 800, color: palette.ink }}>@{manifest.brand.username}</div>
      <div style={{ position: "absolute", right: 72, bottom: 28, display: "flex", alignItems: "center", gap: 16 }}>
        <SocialIcon type="comment" red={manifest.brand.red} />
        <SocialIcon type="bookmark" red={manifest.brand.red} />
        <SocialIcon type="heart" red={manifest.brand.red} />
      </div>
    </Base>
  );
}

async function svgToPng(node: React.ReactNode, fonts: Font[], destination: string): Promise<void> {
  const svg = await satori(node, { width: canvas.width, height: canvas.height, fonts });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(destination);
}

export async function renderCarousel(
  manifest: CarouselManifest,
  photos: Array<PhotoAsset | undefined>,
  outputDirectory: string,
): Promise<string[]> {
  await fs.mkdir(outputDirectory, { recursive: true });
  const fonts = await loadFonts();
  const profile = await fileToDataUri(profileImagePath);
  const posePath = path.join(posesDirectory, `${manifest.cover.pose}.png`);
  const pose = await fileToDataUri(posePath);
  const assets: SharedAssets = { profile, pose, fonts };
  const slidePaths: string[] = [];

  const coverPath = path.join(outputDirectory, "1.png");
  await svgToPng(<Cover manifest={manifest} assets={assets} />, fonts, coverPath);
  slidePaths.push(coverPath);

  for (let index = 0; index < manifest.slides.length; index += 1) {
    const photo = photos[index];
    const normalizedPhoto = photo ? { ...photo, localPath: await fileToDataUri(photo.localPath) } : undefined;
    const destination = path.join(outputDirectory, `${index + 2}.png`);
    await svgToPng(
      <ContentPage
        slide={manifest.slides[index]}
        photo={normalizedPhoto}
        manifest={manifest}
        profile={profile}
        pageNumber={index + 2}
      />,
      fonts,
      destination,
    );
    slidePaths.push(destination);
  }

  const ctaPath = path.join(outputDirectory, `${manifest.slides.length + 2}.png`);
  await svgToPng(<CtaPage manifest={manifest} profile={profile} />, fonts, ctaPath);
  slidePaths.push(ctaPath);

  return slidePaths;
}

export async function createPreview(slides: string[], destination: string): Promise<void> {
  const thumbWidth = 324;
  const thumbHeight = 405;
  const gap = 22;
  const padding = 28;
  const columns = 3;
  const rows = Math.ceil(slides.length / columns);
  const width = padding * 2 + columns * thumbWidth + (columns - 1) * gap;
  const height = padding * 2 + rows * thumbHeight + (rows - 1) * gap;
  const composites = await Promise.all(
    slides.map(async (slide, index) => ({
      input: await sharp(slide).resize(thumbWidth, thumbHeight).png().toBuffer(),
      left: padding + (index % columns) * (thumbWidth + gap),
      top: padding + Math.floor(index / columns) * (thumbHeight + gap),
    })),
  );

  await sharp({ create: { width, height, channels: 3, background: "#EDE7E1" } })
    .composite(composites)
    .png()
    .toFile(destination);
}
