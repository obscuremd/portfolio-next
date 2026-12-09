"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import { SmartLink } from "./smart-link";

type Variant = "solid" | "ghost" | "plain";

/**
 * Button whose label rolls up on hover: two stacked copies of the label slide
 * up together. Colours follow the section theme through currentColor.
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
}: {
  href: string;
  label: string;
  variant?: Variant;
  arrow?: boolean;
  size?: "md" | "lg";
  className?: string;
  cursor?: string;
  newTab?: boolean;
}) {
  const root = useRef<HTMLAnchorElement>(null);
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

  return (
    <SmartLink
      ref={root}
      href={href}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      data-cursor={cursor}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cx(
        "inline-flex items-center gap-2 rounded-md font-mono text-[11px] uppercase tracking-tight",
        size === "lg" ? "h-12 px-6" : "h-10 px-4",
        styles[variant],
        className,
      )}
    >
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
    </SmartLink>
  );
}
