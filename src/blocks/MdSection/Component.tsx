import { Fragment, type ReactNode } from "react";
import { ImageSlot } from "@/components/markdown/image-slot";
import { FadeIn } from "@/components/motion/fade-in";
import { Marquee } from "@/components/motion/marquee";
import { RevealText } from "@/components/motion/reveal-text";
import { RichText } from "@/components/rich-text";
import { RollButton } from "@/components/ui/roll-button";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { cx } from "@/lib/utils";
import type { MdButtonBlock, MdSectionBlock } from "@/payload-types";

type Body = NonNullable<MdSectionBlock["body"]>[number];

/** Images other than "single", and marquees, run wider than the text column. */
const isWide = (b: Body) => (b.blockType === "mdImage" && b.layout !== "single") || b.blockType === "mdMarquee";

type Run = { wide: false; blocks: Body[] } | { wide: true; block: Body };

function runsOf(body: Body[]): Run[] {
  const runs: Run[] = [];
  for (const b of body) {
    const last = runs[runs.length - 1];
    if (isWide(b)) runs.push({ wide: true, block: b });
    else if (last && !last.wide) last.blocks.push(b);
    else runs.push({ wide: false, blocks: [b] });
  }
  return runs;
}

const BUTTON_VARIANT = { solid: "solid", outline: "ghost", text: "plain" } as const;

function Buttons({ buttons }: { buttons: MdButtonBlock[] }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {buttons.map((b, i) => (
        <RollButton
          key={b.id ?? i}
          href={b.href}
          label={b.label}
          variant={BUTTON_VARIANT[b.style ?? "solid"]}
          newTab={Boolean(b.newTab)}
        />
      ))}
    </div>
  );
}

/** The text column: statements, rich text, cards, buttons (grouped into a row) and single images. */
function Column({ blocks }: { blocks: Body[] }) {
  const out: ReactNode[] = [];
  let buttons: MdButtonBlock[] = [];
  let cards = 0;
  const flushButtons = () => {
    if (buttons.length) out.push(<Buttons key={`b${out.length}`} buttons={buttons} />);
    buttons = [];
  };

  blocks.forEach((b, i) => {
    if (b.blockType === "mdButton") {
      buttons.push(b);
      return;
    }
    flushButtons();
    const key = b.id ?? i;
    switch (b.blockType) {
      case "mdStatement":
        out.push(
          <RevealText key={key} as="p" className="whitespace-pre-line text-h2 font-medium">
            {b.text}
          </RevealText>,
        );
        break;
      case "mdText":
        out.push(<RichText key={key} data={b.richText} className="max-w-2xl text-lead" />);
        break;
      case "mdFeatures":
        out.push(
          <FadeIn key={key} className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {(b.items ?? []).map((f, j) => (
              <div key={f.id ?? j}>
                <span className="font-mono text-[11px] text-accent-deep [.theme-dark_&]:text-accent">
                  {String(++cards).padStart(2, "0")}
                </span>
                <p className="mt-2 text-h3 font-medium">{f.title}</p>
                {f.body && <p className="mt-2 whitespace-pre-line text-[var(--muted-fg)]">{f.body}</p>}
              </div>
            ))}
          </FadeIn>,
        );
        break;
      case "mdImage":
        out.push(<ImageSlot key={key} block={b} inColumn />);
        break;
    }
  });
  flushButtons();
  return <>{out}</>;
}

function Wide({ block }: { block: Body }) {
  if (block.blockType === "mdMarquee") {
    return (
      <Marquee speed={40}>
        {(block.items ?? []).map((s) => (
          <span key={s} className="mx-6 inline-flex items-center gap-6 text-h2 font-medium">
            {s}
            <span className="text-[0.5em] text-accent">✳</span>
          </span>
        ))}
      </Marquee>
    );
  }
  if (block.blockType === "mdImage") return <ImageSlot block={block} />;
  return null;
}

/**
 * A markdown section: the ## heading as a ( LABEL ) on the left, the text
 * column on the right, wide images and marquees spanning the page between.
 */
export function MdSection({ block }: { block: MdSectionBlock }) {
  const runs = runsOf(block.body ?? []);
  const heading = block.heading?.trim();
  const firstColumn = runs.findIndex((r) => !r.wide);
  const headingAbove = heading && firstColumn !== 0;

  return (
    <Section settings={block.section} className="overflow-hidden">
      <div className="space-y-12 md:space-y-16">
        {headingAbove && (
          <Container>
            <Eyebrow className="border-t border-[var(--line)] pt-8">{heading}</Eyebrow>
          </Container>
        )}
        {runs.map((run, i) =>
          run.wide ? (
            <Fragment key={i}>
              <Wide block={run.block} />
            </Fragment>
          ) : (
            <Container key={i}>
              <div
                className={cx(
                  "grid gap-8 md:grid-cols-12",
                  heading && i === firstColumn && !headingAbove && "border-t border-[var(--line)] pt-8",
                )}
              >
                {heading && i === firstColumn && !headingAbove && <Eyebrow className="md:col-span-3">{heading}</Eyebrow>}
                <div className="space-y-8 md:col-span-9 md:col-start-4">
                  <Column blocks={run.blocks} />
                </div>
              </div>
            </Container>
          ),
        )}
      </div>
    </Section>
  );
}
