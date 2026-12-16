import { RenderBlocks } from "@/blocks/RenderBlocks";
import { getHome } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ path: "/" });

/** The home page's sections live in src/content/site.ts (`home`). Its title and description are the site defaults. */
export default function HomePage() {
  return <RenderBlocks blocks={getHome().layout} />;
}
