import { AboutClient } from "@/components/about/about-client";
import { PageTitle } from "@/components/ui/page-title";
import { Section } from "@/components/ui/section";
import { getExperience, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ title: "About", description: getSettings().bio, path: "/about", type: "profile" });

export default function AboutPage() {
  const settings = getSettings();
  return (
    <>
      <PageTitle title="About" intro={settings.title || settings.role} settings={{ theme: "light" }} />
      <Section settings={{ theme: "light", spacing: "none" }}>
        <AboutClient settings={settings} experience={getExperience()} />
      </Section>
    </>
  );
}
