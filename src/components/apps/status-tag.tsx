import type { Project } from "@/content/types";
import { cx } from "@/lib/utils";

const LABEL: Record<NonNullable<Project["status"]>, string> = {
  live: "Live",
  beta: "Beta",
  "in-progress": "In development",
};

/** A small pill for where a project is at. The dot pulses while it's still being built. */
export function StatusTag({ status, className }: { status?: Project["status"]; className?: string }) {
  if (!status) return null;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,currentColor_25%,transparent)] px-2.5 py-1 font-mono text-[10px] uppercase leading-none",
        className,
      )}
    >
      <span className={cx("size-1.5 rounded-full bg-accent", status === "in-progress" && "animate-pulse")} />
      {LABEL[status]}
    </span>
  );
}
