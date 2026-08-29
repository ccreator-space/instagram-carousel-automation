import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import satori, { type Font } from "satori";
import sharp from "sharp";
import { canvas, palette, profileImagePath, projectRoot } from "./config.js";
import { fileToDataUri } from "./files.js";
import type { CarouselManifest, ContentSlide, IconName } from "./schema.js";
import type { PhotoAsset } from "./pexels.js";

type Brand = CarouselManifest["brand"];

type SharedAssets = {
  profile: string;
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

function Cover({ manifest, assets }: { manifest: CarouselManifest; assets: SharedAssets }) {
  const { cover, brand } = manifest;
  const total = manifest.slides.length + 2;

  return (
    <Base brand={brand}>
      <Header profile={assets.profile} brand={brand} />
      <div style={{ position: "absolute", top: 220, left: 72, width: 936, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ fontSize: 82, lineHeight: 0.96, letterSpacing: -3.5, fontWeight: 900, color: palette.ink }}>
          {cover.title}
        </div>
        <div style={{ marginTop: 9, fontSize: 84, lineHeight: 0.98, letterSpacing: -3.5, fontWeight: 900, color: brand.red }}>
          {cover.highlight}
        </div>
        <div style={{ marginTop: 30, maxWidth: 820, fontSize: 34, lineHeight: 1.35, fontWeight: 600, color: palette.muted }}>
          {cover.subtitle}
        </div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 720, height: 470, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", left: 70, top: 92, padding: "14px 22px", borderRadius: 999, background: palette.paper, border: `2px solid ${brand.red}1C`, fontSize: 22, fontWeight: 900, color: palette.ink, transform: "rotate(-6deg)", boxShadow: "0 12px 30px rgba(48,31,24,.08)" }}>NET ANLATIM</div>
        <div style={{ position: "absolute", right: 54, bottom: 80, padding: "14px 22px", borderRadius: 999, display: "flex", background: brand.red, color: "#FFFFFF", fontSize: 22, fontWeight: 900, transform: "rotate(5deg)", boxShadow: `0 14px 32px ${brand.red}35` }}>{String(total).padStart(2, "0")} SAYFA</div>
        <div style={{ width: 390, height: 390, borderRadius: 195, display: "flex", alignItems: "center", justifyContent: "center", background: `${brand.red}0B`, border: `3px dashed ${brand.red}2A` }}>
          <div style={{ width: 230, height: 230, borderRadius: 62, display: "flex", alignItems: "center", justifyContent: "center", background: palette.paper, border: `3px solid ${brand.red}22`, boxShadow: "0 24px 70px rgba(48,31,24,.14)", transform: "rotate(4deg) scale(1.35)" }}>
            <TopicIcon name={cover.accentIcon} color={brand.red} />
          </div>
        </div>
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

function SlideHeading({ slide, large = false }: { slide: ContentSlide; large?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {slide.title ? <div style={{ maxWidth: 936, fontSize: large ? 74 : 56, lineHeight: 1.03, letterSpacing: large ? -3 : -2, fontWeight: 900, color: palette.ink }}>{slide.title}</div> : null}
      {slide.highlight ? <div style={{ marginTop: 10, maxWidth: 936, fontSize: large ? 70 : 48, lineHeight: 1.05, letterSpacing: -2, fontWeight: 900, color: "#C9252D" }}>{slide.highlight}</div> : null}
      {slide.body ? <div style={{ marginTop: 24, maxWidth: 936, fontSize: large ? 36 : 31, lineHeight: 1.38, fontWeight: 600, color: palette.muted }}>{slide.body}</div> : null}
    </div>
  );
}

function PhotoLayout({ slide, visual, brand, icon }: { slide: ContentSlide; visual?: string; brand: Brand; icon: IconName }) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1350, display: "flex" }}>
      <div style={{ position: "absolute", top: 218, left: 72, width: 936, display: "flex" }}><SlideHeading slide={slide} /></div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 748, height: 478, display: "flex", borderRadius: 34, overflow: "hidden", background: `${brand.red}12`, boxShadow: "0 18px 52px rgba(48,31,24,.12)" }}>
        {visual ? <img src={visual} style={{ width: "100%", height: "100%", objectFit: slide.assetFit }} /> : <FallbackVisual brand={brand} icon={icon} />}
      </div>
    </div>
  );
}

function VisualLayout({ slide, visual, brand, icon }: { slide: ContentSlide; visual?: string; brand: Brand; icon: IconName }) {
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 190, bottom: 100, display: "flex", borderRadius: 38, overflow: "hidden", background: palette.paper, boxShadow: "0 22px 65px rgba(48,31,24,.14)" }}>
      {visual ? <img src={visual} style={{ width: "100%", height: "100%", objectFit: slide.assetFit }} /> : <FallbackVisual brand={brand} icon={icon} />}
      {slide.title || slide.body ? <div style={{ position: "absolute", left: 34, right: 34, bottom: 34, padding: "28px 32px", borderRadius: 26, display: "flex", flexDirection: "column", background: "rgba(255,253,252,.94)" }}><SlideHeading slide={slide} /></div> : null}
    </div>
  );
}

function StatementLayout({ slide, brand, icon }: { slide: ContentSlide; brand: Brand; icon: IconName }) {
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 215, bottom: 120, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ width: 138, height: 138, marginBottom: 48, borderRadius: 38, display: "flex", alignItems: "center", justifyContent: "center", background: palette.paper, border: `2px solid ${brand.red}24`, boxShadow: "0 18px 48px rgba(48,31,24,.10)", transform: "rotate(-5deg)" }}><TopicIcon name={icon} color={brand.red} /></div>
      <SlideHeading slide={slide} large />
    </div>
  );
}

function CardsLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const items = slide.items ?? [];
  const cardWidth = items.length <= 3 ? 936 : 452;
  const cardHeight = items.length <= 3 ? 190 : items.length <= 4 ? 255 : 220;
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 100, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 38, display: "flex", flexWrap: "wrap", gap: 24 }}>
        {items.map((item, index) => <div key={index} style={{ width: cardWidth, minHeight: cardHeight, padding: "28px 30px", borderRadius: 28, display: "flex", flexDirection: "column", justifyContent: "center", background: item.accent ? brand.red : palette.paper, color: item.accent ? "#FFFFFF" : palette.ink, border: `2px solid ${item.accent ? brand.red : `${brand.red}14`}`, boxShadow: "0 14px 38px rgba(48,31,24,.08)" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: item.accent ? "rgba(255,255,255,.72)" : brand.red }}>{item.value ?? String(index + 1).padStart(2, "0")}</div>
          <div style={{ marginTop: 7, fontSize: 32, lineHeight: 1.08, fontWeight: 900 }}>{item.title}</div>
          {item.body ? <div style={{ marginTop: 10, fontSize: 24, lineHeight: 1.32, fontWeight: 600, color: item.accent ? "rgba(255,255,255,.86)" : palette.muted }}>{item.body}</div> : null}
        </div>)}
      </div>
    </div>
  );
}

function ComparisonLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 108, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 46, display: "flex", gap: 26 }}>
        {items.map((item, index) => <div key={index} style={{ width: 455, minHeight: 560, padding: "38px 34px", borderRadius: 34, display: "flex", flexDirection: "column", background: item.accent || index === 1 ? brand.red : palette.paper, color: item.accent || index === 1 ? "#FFFFFF" : palette.ink, border: `2px solid ${brand.red}18`, boxShadow: "0 18px 48px rgba(48,31,24,.10)" }}>
          <div style={{ fontSize: 24, fontWeight: 900, opacity: .72 }}>{item.value ?? (index === 0 ? "YAPMA" : "BUNU YAP")}</div>
          <div style={{ marginTop: 24, fontSize: 42, lineHeight: 1.05, fontWeight: 900 }}>{item.title}</div>
          {item.body ? <div style={{ marginTop: 28, fontSize: 28, lineHeight: 1.38, fontWeight: 600, opacity: .86 }}>{item.body}</div> : null}
        </div>)}
      </div>
    </div>
  );
}

function StepsLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 102, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((item, index) => <div key={index} style={{ minHeight: 132, padding: "22px 28px", borderRadius: 26, display: "flex", alignItems: "center", background: palette.paper, border: `2px solid ${brand.red}13` }}>
          <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", background: index === 0 || item.accent ? brand.red : `${brand.red}10`, color: index === 0 || item.accent ? "#FFFFFF" : brand.red, fontSize: 28, fontWeight: 900 }}>{item.value ?? index + 1}</div>
          <div style={{ marginLeft: 24, display: "flex", flexDirection: "column" }}><div style={{ fontSize: 31, fontWeight: 900 }}>{item.title}</div>{item.body ? <div style={{ marginTop: 5, fontSize: 23, lineHeight: 1.3, fontWeight: 600, color: palette.muted }}>{item.body}</div> : null}</div>
        </div>)}
      </div>
    </div>
  );
}

function StatsLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 100, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 44, display: "flex", flexWrap: "wrap", gap: 24 }}>
        {items.map((item, index) => <div key={index} style={{ width: 452, minHeight: 255, padding: "30px", borderRadius: 30, display: "flex", flexDirection: "column", justifyContent: "center", background: index === 0 || item.accent ? brand.red : palette.paper, color: index === 0 || item.accent ? "#FFFFFF" : palette.ink, boxShadow: "0 16px 42px rgba(48,31,24,.09)" }}>
          <div style={{ fontSize: 58, lineHeight: 1, letterSpacing: -2, fontWeight: 900 }}>{item.value}</div><div style={{ marginTop: 17, fontSize: 30, fontWeight: 900 }}>{item.title}</div>{item.body ? <div style={{ marginTop: 8, fontSize: 22, lineHeight: 1.3, fontWeight: 600, opacity: .78 }}>{item.body}</div> : null}
        </div>)}
      </div>
    </div>
  );
}

function ChartLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 100, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 44, padding: "34px", display: "flex", flexDirection: "column", gap: 28, borderRadius: 32, background: palette.paper, border: `2px solid ${brand.red}14`, boxShadow: "0 16px 42px rgba(48,31,24,.08)" }}>
        {items.map((item, index) => {
          const amount = item.amount ?? Math.max(18, 100 - index * 14);
          return <div key={index} style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><div style={{ fontSize: 28, fontWeight: 900, color: palette.ink }}>{item.title}</div><div style={{ fontSize: 25, fontWeight: 900, color: brand.red }}>{item.value ?? `${amount}%`}</div></div>
            <div style={{ marginTop: 12, width: "100%", height: 28, display: "flex", borderRadius: 14, overflow: "hidden", background: `${brand.red}0C` }}><div style={{ width: `${amount}%`, height: 28, borderRadius: 14, background: item.accent || index === 0 ? brand.red : `${brand.red}9A` }} /></div>
            {item.body ? <div style={{ marginTop: 8, fontSize: 21, fontWeight: 600, color: palette.muted }}>{item.body}</div> : null}
          </div>;
        })}
      </div>
    </div>
  );
}

function TableLayout({ slide, brand }: { slide: ContentSlide; brand: Brand }) {
  const headers = slide.tableHeaders ?? ["Kavram", "Karşılığı", "Not"];
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 100, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 42, display: "flex", flexDirection: "column", borderRadius: 30, overflow: "hidden", border: `2px solid ${brand.red}16`, background: palette.paper }}>
        <div style={{ height: 82, padding: "0 26px", display: "flex", alignItems: "center", background: brand.red, color: "#FFFFFF" }}>{headers.map((header, index) => <div key={index} style={{ width: index === 0 ? "32%" : "34%", fontSize: 23, fontWeight: 900 }}>{header}</div>)}</div>
        {items.map((item, index) => <div key={index} style={{ minHeight: 116, padding: "19px 26px", display: "flex", alignItems: "center", borderTop: index ? `2px solid ${palette.line}` : "none", background: index % 2 ? `${brand.red}05` : palette.paper }}>
          <div style={{ width: "32%", fontSize: 27, fontWeight: 900, color: palette.ink }}>{item.title}</div><div style={{ width: "34%", fontSize: 25, fontWeight: 800, color: brand.red }}>{item.value}</div><div style={{ width: "34%", fontSize: 22, lineHeight: 1.25, fontWeight: 600, color: palette.muted }}>{item.body}</div>
        </div>)}
      </div>
    </div>
  );
}

function DiagramLayout({ slide, brand, icon }: { slide: ContentSlide; brand: Brand; icon: IconName }) {
  const items = slide.items ?? [];
  return (
    <div style={{ position: "absolute", left: 72, right: 72, top: 205, bottom: 100, display: "flex", flexDirection: "column" }}>
      <SlideHeading slide={slide} />
      <div style={{ marginTop: 42, height: 650, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", width: 250, height: 250, borderRadius: 125, display: "flex", alignItems: "center", justifyContent: "center", background: brand.red, boxShadow: `0 22px 55px ${brand.red}30`, transform: "scale(1.18)" }}><TopicIcon name={icon} color="#FFFFFF" /></div>
        <div style={{ width: 936, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignContent: "space-between", rowGap: 190 }}>
          {items.slice(0, 4).map((item, index) => <div key={index} style={{ width: 330, minHeight: 150, padding: "24px", borderRadius: 26, display: "flex", flexDirection: "column", justifyContent: "center", background: palette.paper, border: `2px solid ${brand.red}18`, boxShadow: "0 14px 36px rgba(48,31,24,.08)" }}><div style={{ fontSize: 28, fontWeight: 900, color: palette.ink }}>{item.title}</div>{item.body ? <div style={{ marginTop: 8, fontSize: 21, lineHeight: 1.28, fontWeight: 600, color: palette.muted }}>{item.body}</div> : null}</div>)}
        </div>
      </div>
    </div>
  );
}

function ContentPage({
  slide,
  photo,
  localVisual,
  manifest,
  profile,
  pageNumber,
}: {
  slide: ContentSlide;
  photo?: PhotoAsset;
  localVisual?: string;
  manifest: CarouselManifest;
  profile: string;
  pageNumber: number;
}) {
  const total = manifest.slides.length + 2;
  const visual = localVisual ?? photo?.localPath;
  const layouts: Record<ContentSlide["layout"], React.ReactNode> = {
    photo: <PhotoLayout slide={slide} visual={visual} brand={manifest.brand} icon={manifest.cover.accentIcon} />,
    visual: <VisualLayout slide={slide} visual={visual} brand={manifest.brand} icon={manifest.cover.accentIcon} />,
    statement: <StatementLayout slide={slide} brand={manifest.brand} icon={manifest.cover.accentIcon} />,
    cards: <CardsLayout slide={slide} brand={manifest.brand} />,
    comparison: <ComparisonLayout slide={slide} brand={manifest.brand} />,
    steps: <StepsLayout slide={slide} brand={manifest.brand} />,
    stats: <StatsLayout slide={slide} brand={manifest.brand} />,
    chart: <ChartLayout slide={slide} brand={manifest.brand} />,
    table: <TableLayout slide={slide} brand={manifest.brand} />,
    diagram: <DiagramLayout slide={slide} brand={manifest.brand} icon={manifest.cover.accentIcon} />,
  };
  return (
    <Base brand={manifest.brand}>
      {layouts[slide.layout]}
      <Header profile={profile} brand={manifest.brand} />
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

async function loadLocalVisual(assetPath?: string): Promise<string | undefined> {
  if (!assetPath) return undefined;
  const resolved = path.resolve(projectRoot, assetPath);
  const relative = path.relative(projectRoot, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Slide asset must stay inside the project: ${assetPath}`);
  }
  return fileToDataUri(resolved);
}

export async function renderCarousel(
  manifest: CarouselManifest,
  photos: Array<PhotoAsset | undefined>,
  outputDirectory: string,
): Promise<string[]> {
  await fs.mkdir(outputDirectory, { recursive: true });
  const fonts = await loadFonts();
  const profile = await fileToDataUri(profileImagePath);
  const assets: SharedAssets = { profile, fonts };
  const slidePaths: string[] = [];

  const coverPath = path.join(outputDirectory, "1.png");
  await svgToPng(<Cover manifest={manifest} assets={assets} />, fonts, coverPath);
  slidePaths.push(coverPath);

  for (let index = 0; index < manifest.slides.length; index += 1) {
    const photo = photos[index];
    const normalizedPhoto = photo ? { ...photo, localPath: await fileToDataUri(photo.localPath) } : undefined;
    const localVisual = await loadLocalVisual(manifest.slides[index].assetPath);
    const destination = path.join(outputDirectory, `${index + 2}.png`);
    await svgToPng(
      <ContentPage
        slide={manifest.slides[index]}
        photo={normalizedPhoto}
        localVisual={localVisual}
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
