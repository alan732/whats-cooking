"use client";
import { useEffect, useState } from "react";

const INTRO_KEY = "wc-intro-seen";

/**
 * Full-screen realistic cooking intro splash shown once per browser session.
 * Renders nothing on the server to avoid hydration mismatches.
 */
export function SplashIntro() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_KEY) === "1") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        sessionStorage.setItem(INTRO_KEY, "1");
        return;
      }
      setVisible(true);
      const fadeTimer = setTimeout(() => setFading(true), 2200);
      const doneTimer = setTimeout(() => {
        sessionStorage.setItem(INTRO_KEY, "1");
        setVisible(false);
      }, 2700);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(doneTimer);
      };
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      // ignore
    }
    setFading(true);
    setTimeout(() => setVisible(false), 300);
  };

  return (
    <div
      role="dialog"
      aria-label="What's Cooking intro"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg px-6 transition-all duration-500 ${
        fading ? "pointer-events-none scale-[1.02] opacity-0" : "opacity-100"
      }`}
    >
      {/* Ambient warm kitchen glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-saffron/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -translate-y-12 translate-x-10 h-60 w-60 rounded-full bg-leaf/15 blur-3xl"
      />

      <button
        type="button"
        onClick={dismiss}
        className="absolute right-5 top-5 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-muted backdrop-blur transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
      >
        Skip
      </button>

      {/* Realistic simmering pot & tossing ingredients SVG */}
      <div className="relative flex flex-col items-center">
        <svg
          viewBox="0 0 240 200"
          className="h-52 w-60 drop-shadow-sm"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="potBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3a3934" />
              <stop offset="45%" stopColor="#262624" />
              <stop offset="100%" stopColor="#161614" />
            </linearGradient>
            <linearGradient id="potRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d6d0c4" />
              <stop offset="50%" stopColor="#f5f2eb" />
              <stop offset="100%" stopColor="#b9b2a4" />
            </linearGradient>
            <linearGradient id="brothGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e07a28" />
              <stop offset="50%" stopColor="#f2994a" />
              <stop offset="100%" stopColor="#d46418" />
            </linearGradient>
            <radialGradient id="emberRad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#e07a28" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#e07a28" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Burner ember glow */}
          <ellipse cx="120" cy="176" rx="66" ry="12" fill="url(#emberRad)" className="anim-ember" />
          <rect x="74" y="172" width="92" height="4" rx="2" fill="#e07a28" opacity="0.6" className="anim-ember" />

          {/* Rising steam wisps */}
          <path
            d="M90 88 C82 72, 98 58, 88 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="text-muted/45 anim-steam-1"
          />
          <path
            d="M120 84 C128 66, 112 50, 122 30"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            className="text-muted/50 anim-steam-2"
          />
          <path
            d="M150 88 C158 70, 142 56, 152 38"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            className="text-muted/40 anim-steam-3"
          />

          {/* Simmering pot group */}
          <g className="anim-pot-simmer">
            {/* Handles */}
            <path d="M52 114 C40 114, 38 126, 52 126" fill="none" stroke="#4a4842" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M188 114 C200 114, 202 126, 188 126" fill="none" stroke="#4a4842" strokeWidth="5.5" strokeLinecap="round" />

            {/* Pot body */}
            <path
              d="M54 108 L186 108 L178 154 C176 164, 166 168, 152 168 L88 168 C74 168, 64 164, 62 154 Z"
              fill="url(#potBody)"
            />
            {/* Subtle specular highlight on pot */}
            <path
              d="M68 118 L73 154 C74 159, 78 162, 84 163"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.16"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Simmering broth surface */}
            <ellipse cx="120" cy="108" rx="66" ry="12" fill="url(#brothGrad)" />
            {/* Metallic rim */}
            <ellipse cx="120" cy="108" rx="66" ry="12" fill="none" stroke="url(#potRim)" strokeWidth="3.5" />

            {/* Simmer bubbles */}
            <circle cx="98" cy="106" r="3" fill="#fff4e6" className="anim-bubble-1" />
            <circle cx="122" cy="103" r="3.8" fill="#fff4e6" className="anim-bubble-2" />
            <circle cx="144" cy="107" r="2.6" fill="#fff4e6" className="anim-bubble-3" />

            {/* Tossing tomato slice */}
            <g className="anim-toss-a">
              <circle cx="96" cy="96" r="10" fill="#d9483b" />
              <circle cx="96" cy="96" r="7" fill="#f06b5e" />
              <circle cx="93" cy="94" r="1.3" fill="#ffe5b4" />
              <circle cx="99" cy="97" r="1.3" fill="#ffe5b4" />
            </g>

            {/* Tossing fresh herb leaf & golden onion ring */}
            <g className="anim-toss-b">
              <path
                d="M140 94 C146 84, 158 86, 154 98 C148 102, 138 100, 140 94 Z"
                fill="#3a7d44"
              />
              <path d="M142 96 L151 90" stroke="#a6d8ad" strokeWidth="1.2" strokeLinecap="round" />
              <ellipse cx="122" cy="90" rx="8" ry="4.5" fill="none" stroke="#f7d070" strokeWidth="2.6" />
            </g>
          </g>
        </svg>

        <h1 className="anim-splash-title font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          What&apos;s Cooking?
        </h1>
        <p className="anim-splash-sub mt-2 text-sm text-muted sm:text-base">
          Good food. Small budget. Any kitchen.
        </p>
      </div>
    </div>
  );
}
