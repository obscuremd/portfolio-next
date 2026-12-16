"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import { SmartLink } from "./smart-link";

type Variant = "solid" | "ghost" | "plain";

/**
 * Button whose label rolls up on hover: two stacked copies of the label slide
 * up together. Colours follow the section theme through currentColor.
 * With `href` it's a link; with `onClick` and no `href`, a button.
 */
export function RollButton({
  href,
  label,
  variant = "solid",
  arrow = true,
  size = "md",
  className,
  cursor,
  newTab,
  download,
  onClick,
  disabled,
}: {
  href?: string;
  label: string;
  variant?: Variant;
  arrow?: boolean;
  size?: "md" | "lg";
  className?: string;
  cursor?: string;
  newTab?: boolean;
  /** A file to download rather than a page to open. */
  download?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const root = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const enter = contextSafe(() => {
    gsap.to("[data-roll]", { yPercent: -100, duration: 0.55, ease: "expo.out", overwrite: true });
    gsap.to("[data-arrow]", { x: 3, duration: 0.4, ease: "expo.out", overwrite: true });
  });
  const leave = contextSafe(() => {
    gsap.to("[data-roll]", { yPercent: 0, duration: 0.55, ease: "expo.out", overwrite: true });
    gsap.to("[data-arrow]", { x: 0, duration: 0.4, ease: "expo.out", overwrite: true });
  });

  const styles: Record<Variant, string> = {
    solid: "bg-[var(--fg)] text-[var(--bg)]",
    ghost: "border border-[color-mix(in_oklab,var(--fg)_25%,transparent)] text-[var(--fg)]",
    plain: "text-[var(--fg)] !px-0",
  };

  const classes = cx(
    "inline-flex items-center gap-2 rounded-md font-mono text-[11px] uppercase tracking-tight",
    size === "lg" ? "h-12 px-6" : "h-10 px-4",
    styles[variant],
    className,
  );

  const content = (
    <>
      <span className="relative block overflow-hidden leading-none">
        <span data-roll className="block py-[1px]">
          {label}
        </span>
        <span data-roll aria-hidden className="absolute left-0 top-full block py-[1px]">
          {label}
        </span>
      </span>
      {arrow && (
        <span data-arrow aria-hidden className="text-[10px]">
          ▶
        </span>
      )}
    </>
  );

  if (!href) {
    return (
      <button
        ref={root}
        type="button"
        onClick={onClick}
        disabled={disabled}
        onMouseEnter={enter}
        onMouseLeave={leave}
        onFocus={enter}
        onBlur={leave}
        data-cursor={cursor}
        className={cx(classes, "cursor-pointer disabled:cursor-default disabled:opacity-50")}
      >
        {content}
      </button>
    );
  }

  return (
    <SmartLink
      ref={root}
      href={href}
      onClick={onClick}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      data-cursor={cursor}
      {...(download ? { download: "" } : newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={classes}
    >
      {content}
    </SmartLink>
  );
}
