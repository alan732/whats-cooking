"use client";
import { useEffect } from "react";
import { useProfile } from "@/store/profile";

/** Applies the `dark` class to <html> from the saved theme; follows OS changes in "system" mode. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useProfile((s) => s.profile.theme);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return <>{children}</>;
}
