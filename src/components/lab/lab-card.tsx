"use client";

import { MediaView } from "@/components/media/media-view";
import { SmartLink } from "@/components/ui/smart-link";
import { asMedia, cx } from "@/lib/utils";
import type { Lab } from "@/payload-types";

export const statusStyles: Record<Lab["status"], string> = {
  prototype: "bg-white/15 text-paper",
  alpha: "bg-amber-300 text-ink",
  beta: "bg-accent text-ink",
  released: "bg-paper text-ink",
};

const platformLabel: Record<string, string> = {
  web: "Web",
  android: "Android",
  ios: "iOS",
  windows: "Windows",
  mac: "macOS",
  linux: "Linux",
};

export function LabCard({ item, className }: { item: Lab; className?: string }) {
  const media = asMedia(item.coverVideo) ?? asMedia(item.cover);
  return (
    <SmartLink
      href={`/lab/${item.slug}`}
      data-cursor={item.web?.playUrl ? "Play" : "Open"}
      className={cx("group block", className)}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-graphite text-paper">
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]">
          <MediaView media={media} fallbackTitle={item.title} fallbackSubtitle={item.kind} sizes="(min-width: 768px) 33vw, 100vw" />
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className={cx("rounded px-2 py-1 font-mono text-[10px] uppercase", statusStyles[item.status])}>
            {item.status}
          </span>
          <span className="rounded bg-black/40 px-2 py-1 font-mono text-[10px] uppercase backdrop-blur">{item.kind}</span>
        </div>
        {item.version && (
          <span className="absolute right-3 top-3 rounded bg-black/40 px-2 py-1 font-mono text-[10px] backdrop-blur">
            v{item.version}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-h3 font-medium">{item.title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-[var(--muted-fg)]">{item.summary}</p>
        </div>
        <span aria-hidden className="mt-1 text-lg transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">
          ↗
        </span>
      </div>
      {!!item.platforms?.length && (
        <p className="mt-3 font-mono text-[10px] uppercase text-[var(--muted-fg)]">
          {item.platforms.map((p) => platformLabel[p] ?? p).join(" · ")}
        </p>
      )}
    </SmartLink>
  );
}
