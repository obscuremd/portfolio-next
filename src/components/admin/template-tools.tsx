"use client";

import { Button, toast, useField } from "@payloadcms/ui";
import { muted, panel, pickMarkdown, saveText } from "./md-client";

/** Sidebar on a template: download it, or replace its text from a file (then Save). */
export function TemplateTools() {
  const { value: markdown, setValue } = useField<string>({ path: "markdown" });
  const { value: slug } = useField<string>({ path: "slug" });
  const { value: target } = useField<string>({ path: "target" });

  const load = async () => {
    const file = await pickMarkdown();
    if (!file) return;
    setValue(file.text);
    toast.success(`Loaded ${file.name}. Save to keep it.`);
  };

  return (
    <div style={{ ...panel, marginBottom: "var(--base)" }}>
      <strong style={{ fontSize: 13 }}>Template file</strong>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button
          buttonStyle="secondary"
          size="small"
          margin={false}
          disabled={!markdown}
          onClick={() => saveText(markdown ?? "", `${slug || "template"}.md`)}
        >
          Download .md
        </Button>
        <Button buttonStyle="secondary" size="small" margin={false} onClick={load}>
          Replace from file
        </Button>
      </div>
      <p style={muted}>
        Fill in a copy, then use “Import .md” above the {target === "pages" ? "Pages" : "Projects"} list to create it.
      </p>
    </div>
  );
}
