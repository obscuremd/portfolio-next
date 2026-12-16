"use client";

import type { ComponentProps, ReactNode } from "react";
import { TransitionLink } from "@/components/providers/transition";
import { isExternal } from "@/lib/utils";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string; children: ReactNode };

/**
 * Internal links get the page transition; external links open in a new tab.
 * Downloads (an APK on GitHub, a PDF in /public) are plain links in the same
 * tab, so the file downloads without leaving the page.
 */
export function SmartLink({ href, children, ...rest }: Props) {
  if (rest.download !== undefined) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
  if (isExternal(href) || rest.target === "_blank") {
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
