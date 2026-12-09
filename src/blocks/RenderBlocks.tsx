import { Fragment, type ReactNode } from "react";
import type { Page } from "@/payload-types";
import { AboutBento } from "./AboutBento/Component";
import { BigCta } from "./BigCta/Component";
import { Content } from "./Content/Component";
import { ExperienceTable } from "./ExperienceTable/Component";
import { FeaturedWork } from "./FeaturedWork/Component";
import { GalleryGrid } from "./GalleryGrid/Component";
import { Hero } from "./Hero/Component";
import { ImpactRail } from "./ImpactRail/Component";
import { LabGrid } from "./LabGrid/Component";
import { LogoMarquee } from "./LogoMarquee/Component";
import { MediaBlock } from "./Media/Component";
import { MdSection } from "./MdSection/Component";
import { PageHeader } from "./PageHeader/Component";
import { Services } from "./Services/Component";

type Block = NonNullable<Page["layout"]>[number];
type BlockOf<T extends Block["blockType"]> = Extract<Block, { blockType: T }>;

/**
 * blockType -> component. The `satisfies` check makes TypeScript fail here
 * when a block is added to the CMS without a component to render it.
 */
const components = {
  hero: (b: BlockOf<"hero">) => <Hero block={b} />,
  pageHeader: (b: BlockOf<"pageHeader">) => <PageHeader block={b} />,
  logoMarquee: (b: BlockOf<"logoMarquee">) => <LogoMarquee block={b} />,
  featuredWork: (b: BlockOf<"featuredWork">) => <FeaturedWork block={b} />,
  services: (b: BlockOf<"services">) => <Services block={b} />,
  aboutBento: (b: BlockOf<"aboutBento">) => <AboutBento block={b} />,
  impactRail: (b: BlockOf<"impactRail">) => <ImpactRail block={b} />,
  experienceTable: (b: BlockOf<"experienceTable">) => <ExperienceTable block={b} />,
  labGrid: (b: BlockOf<"labGrid">) => <LabGrid block={b} />,
  galleryGrid: (b: BlockOf<"galleryGrid">) => <GalleryGrid block={b} />,
  content: (b: BlockOf<"content">) => <Content block={b} />,
  mdSection: (b: BlockOf<"mdSection">) => <MdSection block={b} />,
  mediaBlock: (b: BlockOf<"mediaBlock">) => <MediaBlock block={b} />,
  bigCta: (b: BlockOf<"bigCta">) => <BigCta block={b} />,
} satisfies { [K in Block["blockType"]]: (b: BlockOf<K>) => ReactNode };

export function RenderBlocks({ blocks }: { blocks: Page["layout"] | null | undefined }) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((block, i) => {
        const render = components[block.blockType] as (b: Block) => ReactNode;
        if (!render) return null;
        return <Fragment key={block.id ?? i}>{render(block)}</Fragment>;
      })}
    </>
  );
}
