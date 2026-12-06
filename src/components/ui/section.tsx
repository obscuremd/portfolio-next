import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

type Settings = {
  theme?: "light" | "dark" | null;
  spacing?: "default" | "compact" | "none" | null;
  anchor?: string | null;
};

/**
 * Every block renders inside a Section. It sets the light/dark palette via CSS
 * variables (--bg / --fg) that buttons and borders read, the vertical rhythm,
 * and `data-theme` so the nav can match the colour underneath it.
 */
export function Section({
  settings,
  children,
  className,
  as: Tag = "section",
}: {
  settings?: Settings | null;
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "header";
}) {
  const theme = settings?.theme ?? "light";
  const spacing = settings?.spacing ?? "default";
  return (
    <Tag
      id={settings?.anchor || undefined}
      data-theme={theme}
      className={cx(
        "relative",
        theme === "dark" ? "theme-dark" : "theme-light",
        spacing === "default" && "py-24 md:py-36",
        spacing === "compact" && "py-14 md:py-20",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1680px] px-5 md:px-10", className)}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("font-mono text-[11px] uppercase tracking-tight text-[var(--muted-fg)] md:text-xs", className)}>
      ( {children} )
    </p>
  );
}
