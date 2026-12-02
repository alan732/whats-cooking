"use client";
import Script from "next/script";

/**
 * Optional Adsterra Social Bar script, loaded lazily only inside the authenticated/onboarded app shell.
 * Never loads on /auth, /onboarding, or /cook/[id].
 */
export function AdsterraSocialBar() {
  const src = process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_SRC;
  if (!src) return null;
  return <Script src={src} strategy="lazyOnload" />;
}
