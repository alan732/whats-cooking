"use client";
import { useEffect, useState } from "react";

/** True after first client render. Use to avoid SSR/localStorage hydration mismatches. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
