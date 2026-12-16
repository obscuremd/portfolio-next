import { getResume } from "@/lib/resume";
import { renderResumePdf } from "@/lib/resume-pdf";

// Built once at build time and served as a static file.
export const dynamic = "force-static";

/** /resume.pdf: the résumé as a one-page A4 PDF that downloads under your name. */
export async function GET() {
  const r = getResume();
  const pdf = await renderResumePdf(r);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${r.pdf.fileName}"`,
    },
  });
}
