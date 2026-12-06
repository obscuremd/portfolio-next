import type { ReactNode } from "react";

type Tone = "light" | "dark";

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(" ");

/** Grey placeholder for media (image, video, 3D) with a crossed-box glyph. */
export function Box({
  label,
  className,
  tone = "light",
}: {
  label?: string;
  className?: string;
  tone?: Tone;
}) {
  return (
    <div
      className={cx(
        className?.includes("absolute") ? undefined : "relative",
        "overflow-hidden rounded-md border",
        tone === "dark"
          ? "border-white/15 bg-white/[0.04] text-white/45"
          : "border-black/15 bg-black/[0.04] text-black/45",
        className,
      )}
    >
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
        <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeOpacity="0.3" vectorEffect="non-scaling-stroke" />
      </svg>
      {label && (
        <span className="absolute inset-0 grid place-items-center p-3 text-center font-mono text-[10px] uppercase leading-tight tracking-tight">
          <span className={cx("rounded px-1.5 py-0.5", tone === "dark" ? "bg-[#181818]" : "bg-[#efede8]")}>
            {label}
          </span>
        </span>
      )}
    </div>
  );
}

/** Grey bars standing in for body copy. */
export function Lines({
  widths = ["100%", "94%", "68%"],
  tone = "light",
  className,
}: {
  widths?: string[];
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)} aria-hidden>
      {widths.map((w, i) => (
        <span
          key={i}
          style={{ width: w }}
          className={cx("block h-1.5 rounded-full", tone === "dark" ? "bg-white/15" : "bg-black/12")}
        />
      ))}
    </div>
  );
}

/** Stokt-style mono section label: ( LABEL ) */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("font-mono text-[10px] uppercase tracking-tight opacity-60", className)}>( {children} )</p>
  );
}

export function Btn({
  children,
  solid,
  tone = "light",
}: {
  children: ReactNode;
  solid?: boolean;
  tone?: Tone;
}) {
  const solidCls = tone === "dark" ? "bg-paper text-ink" : "bg-ink text-paper";
  const ghostCls = tone === "dark" ? "border border-white/25" : "border border-black/25";
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-mono text-[10px] uppercase",
        solid ? solidCls : ghostCls,
      )}
    >
      {children}
    </span>
  );
}

export function Chip({ children, tone = "light" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={cx(
        "rounded px-1.5 py-0.5 font-mono text-[9px] uppercase",
        tone === "dark" ? "bg-white/12 text-white/70" : "bg-black/8 text-black/60",
      )}
    >
      {children}
    </span>
  );
}

/** Marks copy that is new for the redesign and needs sign-off. */
export function Draft() {
  return (
    <span className="ml-1 inline-block translate-y-[-0.4em] rounded-sm border border-accent px-1 align-middle font-mono text-[9px] font-normal normal-case tracking-normal text-accent">
      draft
    </span>
  );
}

/** A wireframe "screen". */
export function Frame({
  tone = "light",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-xl border p-5 md:p-8",
        tone === "dark" ? "border-black bg-[#141414] text-white" : "border-black/15 bg-[#f8f7f3] text-ink",
        className,
      )}
    >
      {children}
    </div>
  );
}

function NoteList({ label, items, accent }: { label: string; items: string[]; accent?: boolean }) {
  return (
    <div className={cx("rounded-lg border p-4", accent ? "border-accent/50 bg-accent/[0.06]" : "border-line bg-white/50")}>
      <p className={cx("mb-2 font-mono text-[10px] uppercase", accent ? "text-[#0d8a58]" : "text-muted")}>{label}</p>
      <ul className="space-y-1.5 text-[13px] leading-snug text-ink/80">
        {items.map((it) => (
          <li key={it} className="flex gap-2">
            <span className={cx("mt-[7px] size-1 shrink-0 rounded-full", accent ? "bg-[#0d8a58]" : "bg-ink/40")} />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One wireframe section: title, reference mapping, the frame, then content + motion notes. */
export function Spec({
  id,
  num,
  title,
  refNote,
  content,
  motion,
  children,
}: {
  id: string;
  num: string;
  title: string;
  refNote: string;
  content: string[];
  motion: string[];
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 py-12">
      <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-mono text-xs text-muted">{num}</span>
        <h3 className="text-2xl font-medium tracking-tight">{title}</h3>
        <span className="font-mono text-[10px] uppercase text-muted">Stokt ref → {refNote}</span>
      </div>
      {children}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <NoteList label="Content" items={content} />
        <NoteList label="Motion · GSAP" items={motion} accent />
      </div>
    </section>
  );
}

export function PageHeading({ id, route, title, blurb }: { id: string; route: string; title: string; blurb: string }) {
  return (
    <header id={id} className="scroll-mt-16 border-t-2 border-ink pt-10">
      <p className="font-mono text-xs uppercase text-muted">{route}</p>
      <h2 className="mt-1 text-5xl font-medium tracking-[-0.03em]">{title}</h2>
      <p className="mt-3 max-w-2xl text-ink/70">{blurb}</p>
    </header>
  );
}
