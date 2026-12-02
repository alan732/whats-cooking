import { AdsterraSocialBar } from "@/components/ads/AdsterraSocialBar";
import { AppShell } from "@/components/layout/AppShell";
import { OnboardingGuard } from "@/components/layout/OnboardingGuard";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <OnboardingGuard>
      <AppShell>{children}</AppShell>
      <AdsterraSocialBar />
    </OnboardingGuard>
  );
}
