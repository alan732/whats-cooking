import Link from "next/link";

export const metadata = { title: "Privacy · What's Cooking?" };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6 leading-relaxed">
      <Link href="/" className="text-sm text-leaf">← Back</Link>
      <h1 className="font-display text-3xl font-semibold">Privacy policy</h1>
      <p className="text-sm text-muted">Draft template. Have it reviewed against applicable law (e.g. India&apos;s DPDP Act) before public launch.</p>
      <h2 className="font-display text-xl font-semibold">What we store</h2>
      <p>Your profile, pantry, plans and saved recipes are stored in your browser on this device. If you create an account (when enabled), you can upload a copy to our database so you can restore it elsewhere.</p>
      <h2 className="font-display text-xl font-semibold">AI features</h2>
      <p>When enabled and used, the ingredients, preferences (diet, allergies, equipment, budget) or photo you submit are sent through our server to Google&apos;s Gemini API to produce a result. Photos aren&apos;t stored by us. AI output can be wrong and never confirms allergen safety.</p>
      <h2 className="font-display text-xl font-semibold">Your controls</h2>
      <p>In Settings you can export all your data, delete all local data, and (if signed in) delete your account.</p>
      <h2 className="font-display text-xl font-semibold">Tracking</h2>
      <p>This app includes no advertising or analytics trackers.</p>
    </main>
  );
}
