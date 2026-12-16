import { ResumeView } from "@/components/resume/resume-view";
import { Container, Section } from "@/components/ui/section";
import { pageMetadata } from "@/lib/metadata";
import { getResume } from "@/lib/resume";

const r = getResume();

export const metadata = pageMetadata({
  title: "Résumé",
  description: `${r.name}, ${r.role.toLowerCase()} in ${r.location}. Experience, selected work, skills and contact on one printable page.`,
  path: "/resume",
  type: "profile",
});

export default function ResumePage() {
  return (
    <Section settings={{ theme: "dark", spacing: "none" }} className="min-h-svh pb-24 pt-32 md:pb-36 md:pt-40">
      <Container>
        <ResumeView r={r} />
      </Container>
    </Section>
  );
}
