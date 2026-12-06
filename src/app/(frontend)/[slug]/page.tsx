import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageView } from "@/components/page-view";
import { getPage, getPageSlugs } from "@/lib/data";
import { asMedia } from "@/lib/utils";

/**
 * Any page built in the CMS lives at /<slug>. Pages published later are
 * rendered on first request, then cached until the next publish.
 */
export async function generateStaticParams() {
  const slugs = await getPageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  const image = asMedia(page.meta?.image);
  return {
    title: page.meta?.title || page.title,
    description: page.meta?.description ?? undefined,
    openGraph: image?.url ? { images: [image.url] } : undefined,
  };
}

export default async function CmsPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  if (slug === "home") notFound();
  const page = await getPage(slug);
  if (!page) notFound();
  return <PageView page={page} />;
}
