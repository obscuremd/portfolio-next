"use client";

import dynamic from "next/dynamic";
import { useMediaQuery } from "@/lib/use-media-query";
import type { SceneControl } from "./scene";

// three.js only loads in the browser, and only on pages that show a 3D hero.
const Scene = dynamic(() => import("./scene"), { ssr: false });

export function HeroVisual({ control, modelUrl }: { control: SceneControl; modelUrl?: string | null }) {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const animate = !reduce;
  return <Scene control={control} modelUrl={modelUrl} animate={animate} />;
}
