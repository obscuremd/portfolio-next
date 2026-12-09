"use client";

import type { ComponentProps, ReactNode } from "react";
import { TransitionLink } from "@/components/providers/transition";
import { isExternal } from "@/lib/utils";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string; children: ReactNode };

/**
 * Internal links get the page transition; external links open in a new tab.
 * Files served by Payload (/api/media/file/…, /api/builds/file/…) are plain
 * links too, since the router cannot render them.
 */
export function SmartLink({ href, children, ...rest }: Props) {
  if (isExternal(href) || href.startsWith("/api/") || rest.target === "_blank") {
    const newTab = !href.startsWith("mailto:") && !href.startsWith("tel:");
    return (
      <a href={href} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <TransitionLink href={href} {...rest}>
      {children}
    </TransitionLink>
  );
}
