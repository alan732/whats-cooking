"use client";
import { Bookmark, ChevronRight, Recycle, Settings, Shield } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { KitchenSummary } from "@/components/KitchenSummary";

const LINKS = [
  { href: "/saved", label: "Saved, collections & history", icon: Bookmark },
  { href: "/leftovers", label: "Leftover rescue", icon: Recycle },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/privacy", label: "Privacy policy", icon: Shield },
];

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" subtitle="Your kitchen, your rules." />
      <KitchenSummary />
      <Card className="divide-y divide-line">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-3 p-4 hover:bg-sunken">
            <Icon className="h-5 w-5 text-leaf" aria-hidden /><span className="flex-1">{label}</span><ChevronRight className="h-4 w-4 text-muted" aria-hidden />
          </Link>
        ))}
      </Card>
    </div>
  );
}
