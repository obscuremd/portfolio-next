"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLenis } from "lenis/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { gsap, motion, ScrollTrigger } from "@/lib/gsap";
import { labelForPath } from "@/lib/utils";

type Ctx = { navigate: (href: string) => void };
const TransitionContext = createContext<Ctx | null>(null);

const NAV_OFFSET = -90;

/**
 * Page transitions: an ink panel wipes up over the page with the destination's
 * name, the route changes underneath, then the panel lifts off the new page.
 * Hash links on the current page smooth-scroll with Lenis instead.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const overlay = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ hash: string } | null>(null);
  const busy = useRef(false);
  const safety = useRef<number | undefined>(undefined);

  const scrollToHash = useCallback(
    (hash: string, immediate = false) => {
      const el = document.querySelector(hash);
      if (!el) return;
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: NAV_OFFSET, duration: 1.6, immediate });
      else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
    },
    [lenis],
  );

  const reveal = useCallback(() => {
    const hash = pending.current?.hash ?? "";
    pending.current = null;
    window.clearTimeout(safety.current);
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
    lenis?.start();
    ScrollTrigger.refresh();
    gsap
      .timeline({
        onComplete: () => {
          busy.current = false;
          gsap.set(overlay.current, { autoAlpha: 0 });
          if (hash) scrollToHash(hash);
        },
      })
      .to(label.current, { yPercent: -110, duration: 0.45, ease: "power3.in" })
      .to(overlay.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.85, ease: motion.easeInOut }, "-=0.1");
  }, [lenis, scrollToHash]);

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      if (url.pathname === window.location.pathname) {
        if (url.hash) scrollToHash(url.hash);
        else if (lenis) lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (busy.current) return;

      const target = url.pathname + url.search;
      if (window.matchMedia(motion.reduce).matches) {
        router.push(target + url.hash);
        return;
      }

      busy.current = true;
      pending.current = { hash: url.hash };
      if (label.current) label.current.textContent = labelForPath(url.pathname);
      lenis?.stop();
      router.prefetch(target);

      gsap
        .timeline()
        .set(overlay.current, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" })
        .set(label.current, { yPercent: 110 })
        .to(overlay.current, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: motion.easeInOut })
        .to(label.current, { yPercent: 0, duration: 0.6 }, "-=0.3")
        .add(() => {
          router.push(target, { scroll: false });
          // If the route never changes (error, same page), lift the panel anyway.
          safety.current = window.setTimeout(reveal, 4000);
        });
    },
    [lenis, reveal, router, scrollToHash],
  );

  // New route rendered underneath the panel: lift it.
  useEffect(() => {
    if (pending.current) {
      requestAnimationFrame(() => requestAnimationFrame(reveal));
    } else {
      // Back/forward navigation or first load: make sure triggers are measured.
      ScrollTrigger.refresh();
    }
  }, [pathname, reveal]);

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={overlay}
        aria-hidden
        className="pointer-events-none invisible fixed inset-0 z-[80] flex items-end bg-ink p-6 text-paper md:p-10"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <span className="block overflow-hidden">
          <span
            ref={label}
            className="block text-title font-medium uppercase"
          />
        </span>
        <span className="absolute right-6 top-6 font-mono text-xs uppercase text-paper/50 md:right-10 md:top-10">
          ( Loading )
        </span>
      </div>
    </TransitionContext.Provider>
  );
}

export function useTransitionNavigate() {
  return useContext(TransitionContext)?.navigate;
}

/** next/link that plays the page transition for internal navigations. */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<typeof Link>) {
  const navigate = useTransitionNavigate();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !navigate) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || rest.target === "_blank") return;
    e.preventDefault();
    navigate(typeof href === "string" ? href : (href.pathname ?? "/"));
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
