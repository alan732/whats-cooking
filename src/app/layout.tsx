import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { SplashIntro } from "@/components/SplashIntro";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  title: "What's Cooking?",
  description: "Good food. Small budget. Any kitchen.",
};
export const viewport: Viewport = { themeColor: "#faf6ec", width: "device-width", initialScale: 1 };

// Runs before paint so dark mode doesn't flash. Mirrors ThemeProvider logic.
const noFlash = `try{var t=(JSON.parse(localStorage.getItem('wc-profile')||'{}').state||{}).profile;t=t&&t.theme||'system';
if(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: noFlash }} /></head>
      <body className={`${inter.variable} ${fraunces.variable}`}>
        <ThemeProvider>
          <SplashIntro />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
