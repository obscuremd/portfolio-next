import { join } from "node:path";
import { Document, Font, Link, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { ResumeData } from "@/lib/resume";

/*
  The downloadable résumé: a real A4 PDF (selectable text, clickable links),
  drawn at build time by app/(frontend)/resume.pdf/route.ts from the same data
  as the on-screen sheet. It mirrors components/resume/resume-sheet.tsx at
  A4 size, in points: the sheet is 794px across, the page 595pt, so
  1px = 0.75pt. If you change the sheet's layout, change this too.
*/

const font = (file: string) => join(process.cwd(), "src/assets/fonts", file);

Font.register({
  family: "Geist",
  fonts: [
    { src: font("Geist-Regular.ttf"), fontWeight: 400 },
    { src: font("Geist-Medium.ttf"), fontWeight: 500 },
  ],
});
Font.register({ family: "Geist Mono", src: font("GeistMono-Regular.ttf") });
// Never break words with hyphens.
Font.registerHyphenationCallback((word) => [word]);

/** Ink at the sheet's opacities, already mixed onto white paper. */
const ink = {
  full: "#0a0a0a",
  80: "#3b3b3b",
  65: "#606060",
  60: "#6c6c6c",
  55: "#787878",
  50: "#848484",
  45: "#919191",
  30: "#b5b5b5",
  line: "#e2e2e2",
  faint: "#ebebeb",
};
const accent = "#2ee59d";

const s = StyleSheet.create({
  page: { fontFamily: "Geist", color: ink.full, backgroundColor: "#ffffff", paddingTop: 30, paddingHorizontal: 42, paddingBottom: 54 },
  mono: { fontFamily: "Geist Mono", textTransform: "uppercase" },
  row: { flexDirection: "row", marginTop: 10.5, paddingTop: 9, borderTopWidth: 0.75, borderTopColor: ink.line },
  label: { width: 87, marginRight: 18, fontSize: 6.4, color: ink[50] },
  body: { flex: 1 },
  link: { color: ink.full, textDecoration: "none" },
});

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={s.row} wrap={false}>
      <Text style={[s.mono, s.label]}>( {label} )</Text>
      <View style={s.body}>{children}</View>
    </View>
  );
}

function ResumeDocument({ r }: { r: ResumeData }) {
  return (
    <Document
      title={`${r.name}, résumé`}
      author={r.name}
      subject={`${r.role}. ${r.headline}`}
      keywords={r.skills.map((k) => k.tool).join(", ")}
      creator={r.url}
      producer={r.url}
      language="en"
    >
      <Page size="A4" style={s.page}>
        {/* Mark, name and place; availability on the right. */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 15,
                height: 15,
                borderRadius: 7.5,
                backgroundColor: accent,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 6,
              }}
            >
              <Text style={{ fontSize: 6, fontWeight: 500 }}>{r.initials}</Text>
            </View>
            <Text style={{ fontSize: 7.9 }}>
              <Text style={{ fontWeight: 500 }}>{r.shortName}</Text>
              <Text style={{ color: ink[50] }}> · {r.location}</Text>
            </Text>
          </View>
          {r.availability && (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: 4.5, height: 4.5, borderRadius: 2.25, backgroundColor: accent, marginRight: 4.5 }} />
              <Text style={[s.mono, { fontSize: 6.4, color: ink[55] }]}>{r.availability}</Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 21 }}>
          <Text style={{ fontSize: 33, fontWeight: 500, letterSpacing: -1.15, lineHeight: 1 }}>{r.name}</Text>
          <Text style={{ marginTop: 7.5, fontSize: 10.5, color: ink[60], lineHeight: 1.3 }}>
            {r.role} · {r.headline}
          </Text>
        </View>

        <Row label="Profile">
          <Text style={{ fontSize: 7.9, lineHeight: 1.55, color: ink[80] }}>{r.summary}</Text>
        </Row>

        <Row label="Experience">
          {r.experience.map((e, i) => (
            <View key={e.company} style={{ marginTop: i ? 6.75 : 0 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
                <Text style={{ fontSize: 8.6, fontWeight: 500, letterSpacing: -0.15 }}>
                  {e.company} <Text style={{ fontWeight: 400, color: ink[55] }}>· {e.role}</Text>
                </Text>
                <Text style={[s.mono, { fontSize: 6.4, color: ink[50] }]}>{e.period}</Text>
              </View>
              {e.stack.length > 0 && <Text style={[s.mono, { marginTop: 1.5, fontSize: 5.6, color: ink[45] }]}>{e.stack.join(" · ")}</Text>}
              {e.highlights.map((h, j) => (
                <View key={h} style={{ flexDirection: "row", marginTop: j ? 1.5 : 3 }}>
                  <Text style={{ width: 11, fontSize: 7.3, color: ink[30] }}>—</Text>
                  <Text style={{ flex: 1, fontSize: 7.3, lineHeight: 1.5, color: ink[65] }}>{h}</Text>
                </View>
              ))}
            </View>
          ))}
        </Row>

        <Row label="Selected work">
          {r.work.map((w, i) => (
            <View
              key={w.title}
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                paddingTop: i ? 3.75 : 0,
                paddingBottom: i < r.work.length - 1 ? 3.75 : 0,
                borderBottomWidth: i < r.work.length - 1 ? 0.75 : 0,
                borderBottomColor: ink.faint,
              }}
            >
              <Link src={w.href} style={[s.link, { width: 69, marginRight: 12, fontSize: 8.25, fontWeight: 500 }]}>
                {w.title}
              </Link>
              <Text style={{ flex: 1, fontSize: 7.3, color: ink[60] }}>{w.blurb}</Text>
              <Link src={w.href} style={[s.link, { marginLeft: 12, fontFamily: "Geist Mono", fontSize: 6, color: ink[45] }]}>
                {w.text}
              </Link>
            </View>
          ))}
        </Row>

        <Row label="Skills">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {r.skills.map((k, i) => (
              <Text key={k.title} style={{ width: "50%", marginTop: i > 1 ? 3 : 0, fontSize: 7.5 }}>
                <Text style={{ fontWeight: 500 }}>{k.title}</Text>
                <Text style={{ color: ink[55] }}> · {k.tool}</Text>
              </Text>
            ))}
          </View>
        </Row>

        <Row label="Education">
          {r.education.map((e, i) => (
            <Text key={e.school} style={{ marginTop: i ? 1.5 : 0, fontSize: 7.5 }}>
              <Text style={{ fontWeight: 500 }}>{e.school}</Text>
              <Text style={{ color: ink[55] }}> · {e.detail}</Text>
            </Text>
          ))}
        </Row>

        <Row label="Contact">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            <Link src={`mailto:${r.email}`} style={[s.link, { marginRight: 15, marginBottom: 3, fontSize: 7.5, fontWeight: 500 }]}>
              {r.email}
            </Link>
            {r.links.map((l) => (
              <View key={l.label} style={{ flexDirection: "row", alignItems: "flex-end", marginRight: 15, marginBottom: 3 }}>
                <Text style={{ fontSize: 7.5, color: ink[50] }}>{l.label} </Text>
                <Link src={l.href} style={[s.link, { fontFamily: "Geist Mono", fontSize: 6.4 }]}>
                  {l.text}
                </Link>
              </View>
            ))}
          </View>
        </Row>

        {/* Pinned to the foot of the page. */}
        <View
          fixed
          style={{
            position: "absolute",
            left: 42,
            right: 42,
            bottom: 30,
            flexDirection: "row",
            justifyContent: "space-between",
            paddingTop: 9,
            borderTopWidth: 0.75,
            borderTopColor: ink.line,
          }}
        >
          <Text style={[s.mono, { fontSize: 5.6, color: ink[45] }]}>( Résumé )</Text>
          <Link src={`https://${r.url}`} style={[s.link, { fontFamily: "Geist Mono", fontSize: 5.6, color: ink[45] }]}>
            {r.url}
          </Link>
        </View>
      </Page>
    </Document>
  );
}

export function renderResumePdf(r: ResumeData) {
  return renderToBuffer(<ResumeDocument r={r} />);
}
