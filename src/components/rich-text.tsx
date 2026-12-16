import { Fragment, type ReactNode } from "react";
import type { RichTextValue } from "@/content/types";
import { cx, isExternal } from "@/lib/utils";

/** [label](href) links inside a line; everything else is plain text. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const external = isExternal(m[2]);
    out.push(
      <a key={m.index} href={m[2]} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * Plain text from src/content, styled by `.rich-text` in globals.css.
 * Paragraphs are split on blank lines (or given as an array); a paragraph
 * whose lines all start with "- " becomes a list. Links: [label](href).
 */
export function RichText({ data, className }: { data: RichTextValue | null | undefined; className?: string }) {
  if (!data) return null;
  const blocks = (Array.isArray(data) ? data : [data]).flatMap((p) => p.split(/\n\s*\n/)).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={cx("rich-text", className)}>
      {blocks.map((block, i) => {
        const rows = block.split("\n").map((l) => l.trim());
        if (rows.every((r) => r.startsWith("- "))) {
          return (
            <ul key={i}>
              {rows.map((r, j) => (
                <li key={j}>{inline(r.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {rows.map((r, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(r)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
