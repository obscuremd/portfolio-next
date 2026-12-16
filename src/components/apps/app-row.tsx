import { StatusTag } from "@/components/apps/status-tag";
import { MediaView } from "@/components/media/media-view";
import { RollButton } from "@/components/ui/roll-button";
import { SmartLink } from "@/components/ui/smart-link";
import type { Download, Project } from "@/content/types";
import { downloadMeta } from "@/lib/utils";

/** One installable app: cover, name, file facts and a download button. */
export function AppRow({ project: p, download: d, detailed }: { project: Project; download: Download; detailed?: boolean }) {
  return (
    <li data-row className="grid gap-5 border-t border-[var(--line)] py-6 md:grid-cols-12 md:items-center md:gap-8 md:py-8">
      <SmartLink
        href={`/work/${p.slug}`}
        data-cursor="View case"
        className="group relative block aspect-[16/10] overflow-hidden rounded-lg bg-graphite md:col-span-3"
      >
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]">
          <MediaView media={p.cover} fallbackTitle={p.title} sizes="(min-width: 768px) 25vw, 100vw" />
        </div>
      </SmartLink>
      <div className="md:col-span-5">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-h3 font-medium">{p.title}</p>
          <StatusTag status={p.status} className="text-[var(--muted-fg)]" />
        </div>
        {p.subtitle && <p className="mt-2 text-[var(--muted-fg)]">{p.subtitle}</p>}
        {detailed && d.note && <p className="mt-3 max-w-md text-sm text-[var(--muted-fg)]">{d.note}</p>}
      </div>
      <div className="space-y-1 font-mono text-[11px] uppercase text-[var(--muted-fg)] md:col-span-2">
        <p className="text-[var(--fg)]">{downloadMeta(d)}</p>
        {d.requirements && <p>{d.requirements}</p>}
      </div>
      <div className="flex flex-wrap gap-2 md:col-span-2 md:justify-end">
        <RollButton href={d.url} label="Download" download cursor="Download" />
      </div>
    </li>
  );
}
