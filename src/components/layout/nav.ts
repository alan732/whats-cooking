import { Home, Compass, Carrot, CalendarDays, User, type LucideIcon } from "lucide-react";

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/pantry", label: "My Pantry", icon: Carrot },
  { href: "/plan", label: "Meal Plan", icon: CalendarDays },
  { href: "/profile", label: "Profile", icon: User },
];
