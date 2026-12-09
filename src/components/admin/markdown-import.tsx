"use client";

import { Button, toast } from "@payloadcms/ui";
import { useEffect, useState } from "react";
import { fetchTemplates, muted, pickMarkdown, postImport, resultKey, saveText, type TemplateDoc, useApi } from "./md-client";

/**
 * Above the Pages / Projects list: create (or update, matched by slug) a
 * document from a .md file, and download blank templates.
 */
export function MarkdownImport({ collection }: { collection: string }) {
  const api = useApi();
  const [busy, setBusy] = useState(false);
  const [templates, setTemplates] = useState<TemplateDoc[]>([]);

  useEffect(() => {
    fetchTemplates(api, collection).then(setTemplates);
  }, [api, collection]);

  const run = async () => {
    const file = await pickMarkdown();
    if (!file) return;
    setBusy(true);
    try {
      const res = await postImport(api, { markdown: file.text, collection });
      sessionStorage.setItem(resultKey(res.collection, res.id), JSON.stringify(res));
      toast.success(`${res.created ? "Created" : "Updated"} “${res.title}”. Opening it…`);
      window.location.assign(res.adminUrl);
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        padding: "calc(var(--base) * 0.75) 0",
        marginBottom: "var(--base)",
        borderBottom: "1px solid var(--theme-elevation-100)",
      }}
    >
      <Button buttonStyle="secondary" size="small" margin={false} disabled={busy} onClick={run}>
        {busy ? "Importing…" : "Import .md"}
      </Button>
      <p style={muted}>Creates a draft from a markdown file, or updates the one with the same slug.</p>
      {templates.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => saveText(t.markdown, `${t.slug}.md`)}
          style={{ ...muted, background: "none", border: 0, padding: 0, cursor: "pointer", textDecoration: "underline" }}
        >
          ↓ {t.name} template
        </button>
      ))}
    </div>
  );
}
