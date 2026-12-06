"use client";

import { RefreshRouteOnSave } from "@payloadcms/live-preview-react";
import { useRouter } from "next/navigation";

/**
 * Mounted only in Draft Mode. When the page is open inside Payload's Live
 * Preview, every autosave refreshes the server components with the new draft.
 */
export function LivePreviewListener() {
  const router = useRouter();
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={process.env.NEXT_PUBLIC_SERVER_URL ?? ""} />;
}

/** Small pill shown while browsing drafts, with a way out. */
export function DraftBanner() {
  return (
    <div className="fixed bottom-4 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 rounded-full bg-accent px-4 py-2 font-mono text-[11px] uppercase text-ink shadow-lg">
      <span>Preview · drafts visible</span>
      {/* A route handler, not a page: it needs a full request to clear the draft cookie. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/next/exit-preview" className="underline underline-offset-2">
        Exit
      </a>
    </div>
  );
}
