"use client";

import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { TransitionLink } from "@/components/providers/transition";
import { RollButton } from "@/components/ui/roll-button";
import { gsap, motion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cx } from "@/lib/utils";
import { Clock } from "./clock";

type Item = { label: string; href: string };

export function Nav({
  name,
  items,
  ctaLabel,
  ctaHref,
  timezone,
  location,
}: {
  name: string;
  items: Item[];
  ctaLabel: string;
  ctaHref: string;
  timezone?: string | null;
  location?: string | null;
}) {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const lenis = useLenis();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [open, setOpen] = useState(false);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  // Hide on scroll down, show on scroll up. Re-measured on every route.
  useGSAP(
    () => {
      let hidden = false;
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const shouldHide = self.scroll() > 140 && self.direction === 1;
          if (shouldHide === hidden) return;
          hidden = shouldHide;
          gsap.to(bar.current, { yPercent: shouldHide ? -160 : 0, duration: 0.6, ease: motion.ease, overwrite: true });
        },
      });

      // Match the colour of whatever section sits under the bar.
      const sections = gsap.utils.toArray<HTMLElement>("[data-theme]");
      const triggers = sections.map((s) =>
        ScrollTrigger.create({
          trigger: s,
          start: "top 48px",
          end: "bottom 48px",
          onToggle: (self) => self.isActive && setTheme(s.dataset.theme === "light" ? "light" : "dark"),
        }),
      );
      const first = sections.find((s) => s.getBoundingClientRect().top <= 48 && s.getBoundingClientRect().bottom > 48);
      setTheme(first?.dataset.theme === "light" ? "light" : "dark");
      gsap.set(bar.current, { yPercent: 0 });

      return () => {
        st.kill();
        triggers.forEach((t) => t.kill());
      };
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  // Mobile menu timeline.
  useGSAP(
    () => {
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: motion.ease } })
        .set(menu.current, { display: "flex" })
        .fromTo(menu.current, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: motion.easeInOut })
        .from("[data-menu-item]", { yPercent: 110, duration: 0.9, stagger: 0.06 }, "-=0.35")
        .from("[data-menu-meta]", { autoAlpha: 0, duration: 0.5 }, "-=0.5");
    },
    { scope: menu },
  );

  const toggle = (next = !open) => {
    setOpen(next);
    if (next) {
      lenis?.stop();
      menuTl.current?.timeScale(1).play();
    } else {
      lenis?.start();
      menuTl.current?.timeScale(1.6).reverse();
    }
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        ref={bar}
        data-nav-theme={theme}
        className={cx(
          "fixed inset-x-3 top-3 z-50 flex h-14 items-center justify-between rounded-xl border px-4 backdrop-blur-xl transition-colors duration-500 md:inset-x-6 md:top-5 md:px-5",
          theme === "dark"
            ? "border-white/10 bg-ink/55 text-paper [--fg:var(--paper)] [--bg:var(--ink)]"
            : "border-black/10 bg-paper/70 text-ink [--fg:var(--ink)] [--bg:var(--paper)]",
        )}
      >
        <TransitionLink href="/" className="flex items-center gap-2 text-[15px] font-medium tracking-tight" onClick={() => open && toggle(false)}>
          <span aria-hidden className="grid size-6 place-items-center rounded-full bg-accent text-[10px] font-semibold text-ink">
            {name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </span>
          {name}
        </TransitionLink>

        <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 gap-8 md:flex">
          {items.map((item) => (
            <TransitionLink
              key={item.href}
              href={item.href}
              className="group relative font-mono text-[12px] uppercase tracking-tight"
            >
              {item.label}
              <span
                className={cx(
                  "absolute -bottom-1 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]",
                  isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </TransitionLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] uppercase opacity-70 lg:inline">
            {location?.split(",")[0]} <Clock timeZone={timezone} />
          </span>
          <RollButton href={ctaHref} label={ctaLabel} className="hidden sm:inline-flex" />
          <button
            type="button"
            onClick={() => toggle()}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="font-mono text-[12px] uppercase md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menu}
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-ink px-6 pb-10 pt-28 text-paper md:hidden"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2">
          {[{ label: "Home", href: "/" }, ...items].map((item) => (
            <span key={item.href} className="block overflow-hidden">
              <TransitionLink
                data-menu-item
                href={item.href}
                onClick={() => toggle(false)}
                className="block text-h1 font-medium uppercase"
              >
                {item.label}
              </TransitionLink>
            </span>
          ))}
        </nav>
        <div data-menu-meta className="flex items-end justify-between font-mono text-xs uppercase text-paper/60">
          <span>
            {location}
            <br />
            <Clock timeZone={timezone} showOffset />
          </span>
          <a href={ctaHref} className="text-accent">
            {ctaLabel} ▶
          </a>
        </div>
      </div>
    </>
  );
}
