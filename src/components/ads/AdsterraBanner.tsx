"use client";
import { useEffect, useRef } from "react";

/**
 * Non-intrusive Adsterra Banner / Smartlink slot.
 * Renders nothing unless NEXT_PUBLIC_ADSTERRA_BANNER_KEY + NEXT_PUBLIC_ADSTERRA_BANNER_SCRIPT
 * (or NEXT_PUBLIC_ADSTERRA_SMARTLINK_URL) are configured in .env.local / Vercel.
 */
export function AdsterraBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bannerKey = process.env.NEXT_PUBLIC_ADSTERRA_BANNER_KEY;
  const bannerScript = process.env.NEXT_PUBLIC_ADSTERRA_BANNER_SCRIPT;
  const smartlink = process.env.NEXT_PUBLIC_ADSTERRA_SMARTLINK_URL;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !bannerKey || !bannerScript) return;
    el.innerHTML = "";

    const opts = document.createElement("script");
    opts.type = "text/javascript";
    opts.text = `atOptions = ${JSON.stringify({
      key: bannerKey,
      format: "iframe",
      height: 50,
      width: 320,
      params: {},
    })};`;

    const invoke = document.createElement("script");
    invoke.type = "text/javascript";
    invoke.src = bannerScript;
    invoke.async = true;

    el.appendChild(opts);
    el.appendChild(invoke);

    return () => {
      el.innerHTML = "";
    };
  }, [bannerKey, bannerScript]);

  if ((!bannerKey || !bannerScript) && !smartlink) return null;

  return (
    <aside aria-label="Sponsored" className="mt-6 flex flex-col items-center gap-1.5 rounded-2xl border border-line/70 bg-sunken/60 px-4 py-3 text-center">
      <span className="text-[10px] font-medium uppercase tracking-wider text-muted">
        Sponsored
      </span>
      {bannerKey && bannerScript ? (
        <div ref={containerRef} className="flex min-h-[50px] w-full max-w-[320px] items-center justify-center overflow-hidden" />
      ) : smartlink ? (
        <a
          href={smartlink}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="text-xs font-medium text-leaf underline underline-offset-4 hover:opacity-80"
        >
          Check out today&apos;s featured kitchen deals
        </a>
      ) : null}
    </aside>
  );
}
