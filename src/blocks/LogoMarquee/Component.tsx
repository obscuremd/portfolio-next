import Image from "next/image";
import { Marquee } from "@/components/motion/marquee";
import { Container, Eyebrow, Section } from "@/components/ui/section";
import { asMedia } from "@/lib/utils";
import type { LogoMarqueeBlock } from "@/payload-types";

export function LogoMarquee({ block }: { block: LogoMarqueeBlock }) {
  const items = block.items ?? [];
  if (!items.length) return null;
  const dark = block.section?.theme === "dark";

  return (
    <Section settings={block.section}>
      {block.eyebrow && (
        <Container>
          <Eyebrow>{block.eyebrow}</Eyebrow>
        </Container>
      )}
      <Marquee speed={block.speed ?? 40} className="mt-8 md:mt-10">
        {items.map((item, i) => {
          const logo = asMedia(item.logo);
          const content = logo?.url ? (
            <Image
              src={logo.url}
              alt={logo.alt || item.label}
              width={logo.width ?? 160}
              height={logo.height ?? 40}
              className={`h-7 w-auto opacity-80 md:h-9 ${dark ? "invert" : ""}`}
            />
          ) : (
            <span className="whitespace-nowrap text-h3 font-semibold uppercase opacity-85">
              {item.label}
            </span>
          );
          return (
            <span key={item.id ?? i} className="flex items-center">
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="px-8 md:px-14">
                  {content}
                </a>
              ) : (
                <span className="px-8 md:px-14">{content}</span>
              )}
              <span aria-hidden className="text-lg text-accent">
                ✳
              </span>
            </span>
          );
        })}
      </Marquee>
    </Section>
  );
}
