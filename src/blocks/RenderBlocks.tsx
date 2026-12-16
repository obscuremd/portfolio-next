import { Fragment, type ReactNode } from "react";
import type { Block } from "@/content/types";
import { AboutBento } from "./AboutBento/Component";
import { AppDownloads } from "./AppDownloads/Component";
import { BigCta } from "./BigCta/Component";
import { ExperienceTable } from "./ExperienceTable/Component";
import { FeaturedWork } from "./FeaturedWork/Component";
import { Hero } from "./Hero/Component";
import { ImpactRail } from "./ImpactRail/Component";
import { LogoMarquee } from "./LogoMarquee/Component";
import { MdSection } from "./MdSection/Component";
import { Services } from "./Services/Component";

type BlockOf<T extends Block["blockType"]> = Extract<Block, { blockType: T }>;

/**
 * blockType -> component. The `satisfies` check makes TypeScript fail here
 * when a block type is added without a component to render it.
 */
const components = {
  hero: (b: BlockOf<"hero">) => <Hero block={b} />,
  logoMarquee: (b: BlockOf<"logoMarquee">) => <LogoMarquee block={b} />,
  featuredWork: (b: BlockOf<"featuredWork">) => <FeaturedWork block={b} />,
  services: (b: BlockOf<"services">) => <Services block={b} />,
  aboutBento: (b: BlockOf<"aboutBento">) => <AboutBento block={b} />,
  appDownloads: (b: BlockOf<"appDownloads">) => <AppDownloads block={b} />,
  impactRail: (b: BlockOf<"impactRail">) => <ImpactRail block={b} />,
  experienceTable: (b: BlockOf<"experienceTable">) => <ExperienceTable block={b} />,
  mdSection: (b: BlockOf<"mdSection">) => <MdSection block={b} />,
  bigCta: (b: BlockOf<"bigCta">) => <BigCta block={b} />,
} satisfies { [K in Block["blockType"]]: (b: BlockOf<K>) => ReactNode };

export function RenderBlocks({ blocks }: { blocks: Block[] | null | undefined }) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((block, i) => {
        const render = components[block.blockType] as (b: Block) => ReactNode;
        return <Fragment key={block.id ?? i}>{render(block)}</Fragment>;
      })}
    </>
  );
}
