"use client";

import { StatusTag } from "@/components/apps/status-tag";
import { MediaView } from "@/components/media/media-view";
import { SmartLink } from "@/components/ui/smart-link";
import { cx } from "@/lib/utils";
import type { Project } from "@/content/types";

export function projectHref(p: Project) {
  if (p.caseStudy?.enabled) return `/work/${p.slug}`;
  if (p.liveUrl) return p.liveUrl;
  return "/work";
}

export function projectCursor(p: Project) {
  if (p.caseStudy?.enabled) return "View case";
  if (p.liveUrl) return "Visit site ↗";
  return undefined;
}

/**
 * A project's cover. `overlay` lays the title and tags over the bottom-left;
 * `below` puts them under the image, Awwwards-style, so the composed cover
 * shows uncovered.
 */
export function ProjectCard({
  project,
  index,
  total,
  className,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority,
  variant = "overlay",
}: {
  project: Project;
  index?: number;
  total?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  variant?: "overlay" | "below";
}) {
  const media = project.coverVideo ?? project.cover;

  if (variant === "below") {
    return (
      <SmartLink href={projectHref(project)} data-cursor={projectCursor(project)} className={cx("group block", className)}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-graphite">
          <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.035]">
            <MediaView media={media} fallbackTitle={project.title} fallbackSubtitle={project.subtitle} sizes={sizes} priority={priority} />
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-h3 font-medium transition-colors group-hover:text-accent-deep">{project.title}</p>
              {project.status && project.status !== "live" && <StatusTag status={project.status} className="text-[var(--muted-fg)]" />}
            </div>
            {project.subtitle && <p className="mt-1 text-sm text-[var(--muted-fg)]">{project.subtitle}</p>}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 font-mono text-[11px] uppercase text-[var(--muted-fg)]">
            {index != null && total != null && (
              <span>
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            )}
            {project.year && <span>{project.year}</span>}
          </div>
        </div>
        {!!project.tags?.length && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((t) => (
              <span key={t} className="rounded border border-[var(--line)] px-2 py-1 font-mono text-[10px] uppercase text-[var(--muted-fg)]">
                {t}
              </span>
            ))}
          </div>
        )}
      </SmartLink>
    );
  }

  return (
    <SmartLink
      href={projectHref(project)}
      data-cursor={projectCursor(project)}
      className={cx("group relative block overflow-hidden rounded-xl bg-graphite text-paper", className)}
    >
      <div data-card-media className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.035]">
        <MediaView media={media} fallbackTitle={project.title} fallbackSubtitle={project.subtitle} sizes={sizes} priority={priority} />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
      {project.status && project.status !== "live" && (
        <StatusTag status={project.status} className="absolute left-4 top-4 bg-black/25 text-paper backdrop-blur md:left-6 md:top-5" />
      )}
      {index != null && total != null && (
        <span className="absolute right-4 top-4 font-mono text-[11px] text-paper/70 md:right-6 md:top-5">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      )}
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 md:bottom-6 md:left-6 md:right-6">
        <div>
          <p className="text-h3 font-medium">{project.title}</p>
          {!!project.tags?.length && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {project.tags.slice(0, 3).map((t) => (
                <span key={t} className="rounded bg-white/15 px-2 py-1 font-mono text-[10px] uppercase backdrop-blur">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        {project.year && <span className="font-mono text-[11px] text-paper/70">{project.year}</span>}
      </div>
    </SmartLink>
  );
}
