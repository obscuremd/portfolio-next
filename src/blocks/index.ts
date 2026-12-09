import { AboutBentoBlock } from "./AboutBento/config";
import { BigCtaBlock } from "./BigCta/config";
import { ContentBlock } from "./Content/config";
import { ExperienceTableBlock } from "./ExperienceTable/config";
import { FeaturedWorkBlock } from "./FeaturedWork/config";
import { GalleryGridBlock } from "./GalleryGrid/config";
import { HeroBlock } from "./Hero/config";
import { ImpactRailBlock } from "./ImpactRail/config";
import { LabGridBlock } from "./LabGrid/config";
import { LogoMarqueeBlock } from "./LogoMarquee/config";
import { MediaBlock } from "./Media/config";
import { MdSectionBlock } from "@/markdown/blocks";
import { PageHeaderBlock } from "./PageHeader/config";
import { ServicesBlock } from "./Services/config";

/**
 * Every block the page builder offers. To add a block: create
 * `src/blocks/<Name>/config.ts` + `Component.tsx`, add the config here and
 * the component in `RenderBlocks.tsx`, then run `npm run generate:types`.
 */
export const pageBlocks = [
  HeroBlock,
  PageHeaderBlock,
  LogoMarqueeBlock,
  FeaturedWorkBlock,
  ServicesBlock,
  AboutBentoBlock,
  ImpactRailBlock,
  ExperienceTableBlock,
  LabGridBlock,
  GalleryGridBlock,
  ContentBlock,
  MdSectionBlock,
  MediaBlock,
  BigCtaBlock,
];
