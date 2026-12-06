"use client";

import { useEffect, useState } from "react";

/** Live local time for a time zone. Renders a placeholder until mounted, so SSR never mismatches. */
export function Clock({
  timeZone = "Africa/Lagos",
  seconds = false,
  showOffset = false,
  className,
}: {
  timeZone?: string | null;
  seconds?: boolean;
  showOffset?: boolean;
  className?: string;
}) {
  const [now, setNow] = useState<{ time: string; offset: string } | null>(null);

  useEffect(() => {
    const tz = timeZone || "Africa/Lagos";
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: seconds ? "2-digit" : undefined,
      hour12: false,
    });
    const offset = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" });
    const tick = () => {
      const d = new Date();
      setNow({
        time: time.format(d),
        offset: offset.formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "",
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone, seconds]);

  return (
    <span className={className}>
      <span className="tabular-nums">{now?.time ?? (seconds ? "--:--:--" : "--:--")}</span>
      {showOffset && now?.offset ? <span className="opacity-60"> {now.offset}</span> : null}
    </span>
  );
}
