"use client";

import { Button, toast, useDocumentInfo } from "@payloadcms/ui";
import { useEffect, useState } from "react";
import type { ImportResult } from "@/markdown/service";
import {
  downloadFrom,
  fetchTemplates,
  ImportSummary,
  muted,
  panel,
  pickMarkdown,
  postImport,
  resultKey,
  saveText,
  type TemplateDoc,
  useApi,
} from "./md-client";

/**
 * Sidebar panel on a page or project: download it as .md, upload an edited
 * .md onto it (saved as a draft), and grab a blank template.
 */
export function MarkdownTools() {
  const { id, collectionSlug } = useDocumentInfo();
  const api = useApi();
  const [busy, setBusy] = useState<"down" | "up" | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [templates, setTemplates] = useState<TemplateDoc[]>([]);

  // Show the summary of an import that just reloaded this page.
  useEffect(() => {
    if (!id || !collectionSlug) return;
    const key = resultKey(collectionSlug, id);
    // Read on the next tick: a StrictMode re-run cancels the first timer, not the stored summary.
    const timer = setTimeout(() => {
      const saved = sessionStorage.getItem(key);
      if (!saved) return;
      sessionStorage.removeItem(key);
      try {
        setResult(JSON.parse(saved) as ImportResult);
      } catch {
        // ignore a corrupt entry
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [id, collectionSlug]);

  useEffect(() => {
    if (collectionSlug) fetchTemplates(api, collectionSlug).then(setTemplates);
  }, [api, collectionSlug]);

  if (!collectionSlug) return null;

  const download = async () => {
    setBusy("down");
    try {
      await downloadFrom(`${api}/md/export?collection=${collectionSlug}&id=${id}`, `${collectionSlug}.md`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const upload = async () => {
    const file = await pickMarkdown();
    if (!file || id == null) return;
    setBusy("up");
    try {
      const res = await postImport(api, { markdown: file.text, collection: collectionSlug, id });
      sessionStorage.setItem(resultKey(collectionSlug, res.id), JSON.stringify(res));
      toast.success("Markdown imported. Reloading…");
      window.location.reload();
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(null);
    }
  };

  return (
    <div style={{ ...panel, marginBottom: "var(--base)" }}>
      <strong style={{ fontSize: 13 }}>Markdown</strong>
      {id == null ? (
        <p style={muted}>Save this first, or use “Import .md” above the list to create it from a file.</p>
      ) : (
        <>
          <p style={muted}>Download this as .md, edit it, then upload it back. Uploads save as a draft.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button buttonStyle="secondary" size="small" margin={false} disabled={busy !== null} onClick={download}>
              {busy === "down" ? "Preparing…" : "Download .md"}
            </Button>
            <Button buttonStyle="primary" size="small" margin={false} disabled={busy !== null} onClick={upload}>
              {busy === "up" ? "Importing…" : "Upload .md"}
            </Button>
          </div>
        </>
      )}
      {result && <ImportSummary result={result} onClose={() => setResult(null)} />}
      {templates.length > 0 && (
        <div style={{ display: "grid", gap: 4 }}>
          <p style={muted}>Blank templates:</p>
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => saveText(t.markdown, `${t.slug}.md`)}
              style={{ ...muted, textAlign: "left", background: "none", border: 0, padding: 0, cursor: "pointer", textDecoration: "underline" }}
            >
              ↓ {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
