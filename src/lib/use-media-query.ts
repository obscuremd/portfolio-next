"use client";

import { useSyncExternalStore } from "react";

/**
 * Live media-query match. `serverValue` is what the server render (and the
 * first client render) assumes, so hydration never mismatches.
 */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", notify);
      return () => mq.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
