"use client";

import { useConfig } from "@payloadcms/ui";
import type { CSSProperties } from "react";
import type { ImportResult } from "@/markdown/service";

/** Browser-side helpers shared by the admin markdown tools. */

export function useApi() {
  const { config } = useConfig();
  return `${config.serverURL ?? ""}${config.routes.api}`;
}

export function saveText(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadFrom(url: string, fallbackName: string) {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `Download failed (${res.status}).`);
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? fallbackName;
  saveText(await res.text(), name);
}

/** Opens the file picker; resolves with the chosen file's text, or null if cancelled. */
export function pickMarkdown(): Promise<{ name: string; text: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".md,.markdown,.mdx,.txt,text/markdown,text/plain";
    input.onchange = async () => {
      const file = input.files?.[0];
      resolve(file ? { name: file.name, text: await file.text() } : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export async function postImport(
  api: string,
  body: { markdown: string; collection?: string; id?: string | number },
): Promise<ImportResult> {
  const res = await fetch(`${api}/md/import`, {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, id: body.id != null ? String(body.id) : undefined }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? `Import failed (${res.status}).`);
  return json as ImportResult;
}

export type TemplateDoc = { id: string; name: string; slug: string; markdown: string; target: string };

export async function fetchTemplates(api: string, target?: string): Promise<TemplateDoc[]> {
  const params = new URLSearchParams({ limit: "50", depth: "0", sort: "name" });
  if (target) params.set("where[target][equals]", target);
  const res = await fetch(`${api}/templates?${params}`, { credentials: "include" });
  if (!res.ok) return [];
  return ((await res.json()).docs ?? []) as TemplateDoc[];
}

/** The import summary survives the reload that follows an import (see ImportSummary). */
export const resultKey = (collection: string, id: string | number) => `md-import:${collection}:${id}`;

export const panel: CSSProperties = {
  border: "1px solid var(--theme-elevation-150)",
  borderRadius: "var(--style-radius-m, 6px)",
  padding: "calc(var(--base) * 0.75)",
  display: "grid",
  gap: "calc(var(--base) * 0.5)",
};

export const muted: CSSProperties = { color: "var(--theme-elevation-500)", fontSize: 12, lineHeight: 1.45, margin: 0 };

export function ImportSummary({ result, onClose }: { result: ImportResult; onClose?: () => void }) {
  const empty = result.slots.filter((s) => s.filled === 0);
  return (
    <div style={{ ...panel, background: "var(--theme-elevation-50)" }}>
      <strong style={{ fontSize: 13 }}>
        {result.created ? "Created" : "Updated"} {result.published ? "and published" : "as a draft"}: {result.title}
      </strong>
      {result.slots.length > 0 && (
        <div style={{ display: "grid", gap: 4 }}>
          <p style={muted}>Image slots{empty.length ? ", upload into the empty ones:" : ":"}</p>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, lineHeight: 1.6 }}>
            {result.slots.map((s) => (
              <li key={s.key}>
                <code>{s.key}</code> {s.layout}
                {s.section ? ` in "${s.section}"` : ""}: {s.filled}/{s.count}
              </li>
            ))}
          </ul>
        </div>
      )}
      {result.warnings.length > 0 && (
        <div style={{ display: "grid", gap: 4 }}>
          <p style={{ ...muted, color: "var(--theme-warning-600, #b7791f)" }}>Check these in your file:</p>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, lineHeight: 1.5 }}>
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      {!result.published && <p style={muted}>Nothing is live yet. Fill the image slots, then press Publish.</p>}
      {onClose && (
        <button type="button" onClick={onClose} style={{ ...muted, justifySelf: "start", background: "none", border: 0, padding: 0, cursor: "pointer", textDecoration: "underline" }}>
          Dismiss
        </button>
      )}
    </div>
  );
}
