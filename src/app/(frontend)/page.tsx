import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageView } from "@/components/page-view";
import { getPage } from "@/lib/data";
import { asMedia } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  const image = asMedia(page?.meta?.image);
  return {
    title: page?.meta?.title ? { absolute: page.meta.title } : undefined,
    description: page?.meta?.description ?? undefined,
    openGraph: image?.url ? { images: [image.url] } : undefined,
  };
}

export default async function HomePage() {
  const page = await getPage("home");
  if (!page) notFound();
  return <PageView page={page} />;
}
