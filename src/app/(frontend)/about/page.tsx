import type { Metadata } from "next";
import { AboutClient } from "@/components/about/about-client";
import { PageTitle } from "@/components/ui/page-title";
import { Section } from "@/components/ui/section";
import { getExperience, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [settings, experience] = await Promise.all([getSettings(), getExperience()]);
  return (
    <>
      <PageTitle title="About" intro={settings.title || settings.role} settings={{ theme: "light" }} />
      <Section settings={{ theme: "light", spacing: "none" }}>
        <AboutClient settings={settings} experience={experience} />
      </Section>
    </>
  );
}
