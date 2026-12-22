"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Package, Store, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { orders } = useStore();
  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  ).length;

  // Hide on /mobile because that page renders its own native-style tab bar
  if (pathname === "/mobile") return null;

  const tabs = [
    { href: "/", label: "Home", icon: Home, match: (p: string) => p === "/" },
    {
      href: "/marketplace",
      label: "Market",
      icon: Store,
      match: (p: string) => p.startsWith("/marketplace") || p.startsWith("/listings"),
    },
    {
      href: "/orders",
      label: "Orders",
      icon: Package,
      badge: activeOrders,
      match: (p: string) => p.startsWith("/orders"),
    },
    {
      href: "/messages",
      label: "Messages",
      icon: MessageCircle,
      match: (p: string) => p.startsWith("/messages"),
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
      match: (p: string) => p.startsWith("/profile") || p.startsWith("/dashboard"),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-orchard-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition",
                active ? "text-orchard-700" : "text-orchard-900/50"
              )}
            >
              <div className="relative">
                <Icon className={cn("h-5 w-5", active && "stroke-[2.5]")} />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-mango-400 px-1 text-[9px] font-extrabold text-orchard-950">
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </span>
                ) : null}
              </div>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
