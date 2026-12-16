import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";
import { getSettings } from "@/lib/data";
import { prettyUrl, publicSiteUrl } from "@/lib/site-url";

/*
  Share images (Open Graph / X cards), 1200×630, drawn with next/og in the
  site's own type and colours. Each route's opengraph-image.tsx picks a layout
  below. They're rendered at build time.
*/

export const OG_SIZE = { width: 1200, height: 630 };

const C = {
  ink: "#0a0a0a",
  graphite: "#161616",
  paper: "#f2f0eb",
  accent: "#2ee59d",
  muted: "rgba(242,240,235,0.55)",
  line: "rgba(242,240,235,0.14)",
};

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file));

async function fonts() {
  const [regular, medium, mono] = await Promise.all([font("Geist-Regular.ttf"), font("Geist-Medium.ttf"), font("GeistMono-Regular.ttf")]);
  return [
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

/** A picture from /public, shrunk for the card so it renders quickly. */
export async function picture(publicPath: string, width = 960) {
  const file = await readFile(join(process.cwd(), "public", publicPath.replace(/^\//, "")));
  const jpeg = await sharp(file).resize({ width }).jpeg({ quality: 82 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

const s = getSettings();
const initials = s.shortName
  .split(" ")
  .map((w) => w[0])
  .join("")
  .slice(0, 2);

function Mark({ size = 40 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: C.accent,
        color: C.ink,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.38,
        fontWeight: 500,
        letterSpacing: -0.5,
      }}
    >
      {initials}
    </div>
  );
}

function Eyebrow({ children, color = C.muted }: { children: string; color?: string }) {
  return (
    <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 17, textTransform: "uppercase", color, letterSpacing: 0.4 }}>
      {`( ${children} )`}
    </div>
  );
}

function Header({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Mark />
        <div style={{ display: "flex", fontSize: 24, fontWeight: 500, color: C.paper, letterSpacing: -0.5 }}>{s.shortName}</div>
      </div>
      <Eyebrow>{label}</Eyebrow>
    </div>
  );
}

function Pill({ children, dot }: { children: string; dot?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        border: `1px solid ${C.line}`,
        borderRadius: 999,
        padding: "7px 14px",
        fontFamily: "Geist Mono",
        fontSize: 14,
        textTransform: "uppercase",
        color: C.muted,
      }}
    >
      {dot && <div style={{ width: 7, height: 7, borderRadius: 7, background: C.accent }} />}
      {children}
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: C.ink,
        color: C.paper,
        fontFamily: "Geist",
        padding: 64,
        overflow: "hidden",
        // The site's green glow, low and to the right.
        backgroundImage: "radial-gradient(circle at 92% 112%, rgba(46,229,157,0.24) 0%, rgba(46,229,157,0.08) 32%, rgba(10,10,10,0) 58%)",
      }}
    >
      {children}
    </div>
  );
}

function Shot({ src, width, style }: { src: string; width: number; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
    <img
      src={src}
      width={width}
      height={Math.round(width / 1.6)}
      alt=""
      style={{ borderRadius: 14, border: `1px solid ${C.line}`, objectFit: "cover", ...style }}
    />
  );
}

const host = prettyUrl(publicSiteUrl());

/** A project: text on the left, its cover on the right. */
export async function splitCard({
  label,
  title,
  subtitle,
  cover,
  tags = [],
  status,
  path,
}: {
  label: string;
  title: string;
  subtitle?: string | null;
  cover?: string | null;
  tags?: string[];
  status?: string | null;
  path: string;
}) {
  const img = cover ? await picture(cover, 1200) : null;
  return new ImageResponse(
    (
      <Frame>
        <Header label={label} />
        <div style={{ display: "flex", flexDirection: "column", width: 440, marginTop: 64 }}>
          <div style={{ display: "flex", fontSize: title.length > 9 ? 76 : 88, fontWeight: 500, letterSpacing: -3, lineHeight: 0.95 }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ display: "flex", marginTop: 22, fontSize: 26, lineHeight: 1.3, color: C.muted }}>{subtitle}</div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, position: "absolute", left: 64, bottom: 56, width: 460 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {status && <Pill dot>{status}</Pill>}
            {tags.slice(0, status ? 2 : 3).map((t) => (
              <Pill key={t}>{t}</Pill>
            ))}
          </div>
          <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 14, color: C.muted }}>{`${host}${path}`}</div>
        </div>
        {img && <Shot src={img} width={600} style={{ position: "absolute", right: 64, top: 150 }} />}
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

/** A section page: a big line of type over a strip of covers. */
export async function stackCard({
  label,
  title,
  subtitle,
  covers,
}: {
  label: string;
  title: string;
  subtitle?: string | null;
  covers: string[];
}) {
  const imgs = await Promise.all(covers.slice(0, 4).map((c) => picture(c, 640)));
  return new ImageResponse(
    (
      <Frame>
        <Header label={label} />
        <div style={{ display: "flex", flexDirection: "column", marginTop: 52 }}>
          {title.split("\n").map((line) => (
            <div key={line} style={{ display: "flex", fontSize: 70, fontWeight: 500, letterSpacing: -2.6, lineHeight: 0.98 }}>
              {line}
            </div>
          ))}
          {subtitle && <div style={{ display: "flex", marginTop: 18, fontSize: 24, color: C.muted, maxWidth: 820 }}>{subtitle}</div>}
        </div>
        <div style={{ display: "flex", gap: 16, position: "absolute", left: 64, top: 418 }}>
          {imgs.map((src, i) => (
            <Shot key={i} src={src} width={300} />
          ))}
        </div>
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

/** The résumé: name and line on the left, a sheet of paper on the right. */
export async function sheetCard({ name, headline, rows }: { name: string; headline: string; rows: { label: string; lines: string[] }[] }) {
  const ink = "rgba(10,10,10,0.82)";
  const faint = "rgba(10,10,10,0.5)";
  return new ImageResponse(
    (
      <Frame>
        <Header label="Résumé" />
        <div style={{ display: "flex", flexDirection: "column", width: 560, marginTop: 64 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {name.split(" ").map((line) => (
              <div key={line} style={{ display: "flex", fontSize: 68, fontWeight: 500, letterSpacing: -2.4, lineHeight: 1 }}>
                {line}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 26, lineHeight: 1.3, color: C.muted }}>{headline}</div>
        </div>
        <div style={{ display: "flex", position: "absolute", left: 64, bottom: 56, fontFamily: "Geist Mono", fontSize: 15, color: C.muted }}>
          {`${host}/resume`}
        </div>
        {/* The sheet, running off the bottom edge. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            right: 72,
            top: 132,
            width: 400,
            height: 560,
            background: "#f7f6f2",
            borderRadius: 6,
            padding: "30px 30px",
            color: C.ink,
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Mark size={18} />
            <div style={{ display: "flex", fontSize: 11, color: faint }}>{`${s.shortName} · ${s.location ?? ""}`}</div>
          </div>
          <div style={{ display: "flex", marginTop: 18, fontSize: 25, fontWeight: 500, letterSpacing: -0.8 }}>{name}</div>
          <div style={{ display: "flex", marginTop: 6, fontSize: 11.5, color: faint }}>{headline}</div>
          {rows.map((r) => (
            <div key={r.label} style={{ display: "flex", gap: 14, marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(10,10,10,0.12)" }}>
              <div style={{ display: "flex", width: 74, fontFamily: "Geist Mono", fontSize: 8.5, textTransform: "uppercase", color: faint }}>
                {r.label}
              </div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 4 }}>
                {r.lines.map((l, i) => (
                  <div key={i} style={{ display: "flex", fontSize: 10.5, color: i === 0 ? ink : faint }}>
                    {l}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Frame>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}

/** The site's mark on its own, for favicons and the iOS home-screen icon. */
export async function markIcon(size: number, { square }: { square?: boolean } = {}) {
  const medium = await font("Geist-Medium.ttf");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: square ? C.ink : "transparent",
        }}
      >
        <div
          style={{
            width: square ? size * 0.72 : size,
            height: square ? size * 0.72 : size,
            borderRadius: size,
            background: C.accent,
            color: C.ink,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Geist",
            fontWeight: 500,
            fontSize: size * (square ? 0.3 : 0.44),
            letterSpacing: -size * 0.02,
          }}
        >
          {initials}
        </div>
      </div>
    ),
    { width: size, height: size, fonts: [{ name: "Geist", data: medium, weight: 500, style: "normal" }] },
  );
}
