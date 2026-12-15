"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export function useCountdown(opts: {
  closeAtIso?: string | null;
  totalMs?: number | null;
}) {
  const closeAtMs = useMemo(
    () => (opts.closeAtIso ? new Date(opts.closeAtIso).getTime() : null),
    [opts.closeAtIso]
  );

  const totalMs = opts.totalMs ?? null;

  // Start empty on the server AND on the client's first render, so hydration sees the
  // same HTML; the real time is set right after mount. (Reading Date.now() during the
  // first client render made it differ from the server HTML: a hydration error.)
  const [nowMs, setNowMs] = useState<number | null>(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const tick = () => {
      if (mountedRef.current) setNowMs(Date.now());
    };

    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);

    return () => {
      mountedRef.current = false;
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);

  if (nowMs === null || closeAtMs === null) {
    return {
      remainingMs: null as number | null,
      expired: false,
      warning10s: false,
      pctRemaining: null as number | null,
    };
  }

  const remainingMs = Math.max(0, closeAtMs - nowMs);
  const expired = remainingMs <= 0;
  const warning10s = remainingMs > 0 && remainingMs <= 10_000;

  const pctRemaining =
    !totalMs ? null : Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));

  return { remainingMs, expired, warning10s, pctRemaining };
}
