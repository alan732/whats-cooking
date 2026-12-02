import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { ToastViewport } from "@/components/ui/ToastViewport";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:pl-64">
      <Sidebar />
      <main className="mx-auto w-full max-w-5xl min-w-0 px-4 pb-28 pt-6 sm:px-6 md:px-8 md:pb-12 md:pt-10">{children}</main>
      <BottomNav />
      <ToastViewport />
    </div>
  );
}
