import type { ResumeData } from "@/lib/resume";
import { ResumeSheet } from "./resume-sheet";

/**
 * The copy of the résumé that actually prints. It's hidden on screen; while
 * printing from the CV drawer or /resume, globals.css hides everything else
 * on the page and shows only this, at A4.
 */
export function ResumePrint({ r }: { r: ResumeData }) {
  return (
    <div className="resume-print" aria-hidden>
      <ResumeSheet r={r} />
    </div>
  );
}
