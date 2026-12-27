"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

let stopped = false;

/** Records each page a visitor with a code opens. The server ignores everyone else, and one refusal ends it. */
export function VisitRecorder() {
  const pathname = usePathname();
  useEffect(() => {
    if (stopped) return;
    fetch("/gate/seen", { method: "POST", body: pathname, keepalive: true })
      .then((response) => { if (!response.ok) stopped = true; })
      .catch(() => undefined);
  }, [pathname]);
  return null;
}
