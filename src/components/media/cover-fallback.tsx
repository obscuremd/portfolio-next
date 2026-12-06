import { cx } from "@/lib/utils";

/**
 * Typographic poster used when a project or lab entry has no cover yet:
 * a fine grid, a soft accent glow, the title set large and the subtitle in mono.
 */
export function CoverFallback({
  title,
  subtitle,
  tone = "dark",
  className,
}: {
  title?: string;
  subtitle?: string | null;
  tone?: "dark" | "light";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cx(
        "absolute inset-0 overflow-hidden",
        dark ? "bg-graphite text-paper" : "bg-[#e7e4dc] text-ink",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: `linear-gradient(${dark ? "rgb(255 255 255/0.05)" : "rgb(0 0 0/0.06)"} 1px, transparent 1px), linear-gradient(90deg, ${dark ? "rgb(255 255 255/0.05)" : "rgb(0 0 0/0.06)"} 1px, transparent 1px)`,
          backgroundSize: "64px 64px",
        }}
      />
      <div
        aria-hidden
        className="absolute -right-1/4 -top-1/3 aspect-square w-[80%] rounded-full bg-accent/25 blur-[120px]"
      />
      <div aria-hidden className="grain absolute inset-0" />
      {title && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-h1 font-medium">{title}</span>
          {subtitle && (
            <span className={cx("mt-4 font-mono text-[11px] uppercase", dark ? "text-paper/50" : "text-ink/50")}>
              ( {subtitle} )
            </span>
          )}
        </div>
      )}
    </div>
  );
}
