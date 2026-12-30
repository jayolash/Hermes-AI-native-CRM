"use client";

import { useEffect, useState } from "react";

/** The current time, ticking until `until` passes. Drives the "8 seconds left" countdowns. */
export function useNow(until: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until === null) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= until) clearInterval(t);
    }, 200);
    return () => clearInterval(t);
  }, [until]);
  return now;
}
