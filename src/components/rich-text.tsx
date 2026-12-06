import type { DefaultNodeTypes, SerializedLinkNode } from "@payloadcms/richtext-lexical";
import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText as LexicalRichText,
} from "@payloadcms/richtext-lexical/react";
import type { ComponentProps } from "react";
import { pathFor } from "@/lib/preview";
import { cx } from "@/lib/utils";

/** Internal links in the editor point at a document; turn that into its site URL. */
function internalDocToHref({ linkNode }: { linkNode: SerializedLinkNode }) {
  const doc = linkNode.fields.doc;
  if (!doc) return "#";
  const slug = typeof doc.value === "object" ? (doc.value as { slug?: string }).slug : undefined;
  return pathFor(doc.relationTo, slug);
}

const converters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
});

type Props = { data: ComponentProps<typeof LexicalRichText>["data"] | null | undefined; className?: string };

/** Lexical rich text from the CMS, styled by `.rich-text` in globals.css. */
export function RichText({ data, className }: Props) {
  if (!data) return null;
  return <LexicalRichText data={data} converters={converters} className={cx("rich-text", className)} />;
}
