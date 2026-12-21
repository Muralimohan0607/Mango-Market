"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Store,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

const WORKSPACES = [
  { href: "/dashboard/buyer", label: "Buyer", icon: ShoppingBag, role: "buyer" as const },
  { href: "/dashboard/farmer", label: "Farmer", icon: Sprout, role: "farmer" as const },
  { href: "/dashboard/seller", label: "Seller", icon: Store, role: "seller" as const },
  { href: "/dashboard/admin", label: "Admin", icon: ShieldCheck, role: "admin" as const },
];

export function DashboardShell({
  title,
  subtitle,
  roleLabel,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  roleLabel: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { setRole } = useStore();

  return (
    <div className="container-app py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-60 lg:shrink-0">
          <div className="card sticky top-28 p-3">
            <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-widest text-orchard-900/45">
              Workspaces
            </p>
            <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
              {WORKSPACES.map((ws) => {
                const Icon = ws.icon;
                const active = pathname === ws.href;
                return (
                  <Link
                    key={ws.href}
                    href={ws.href}
                    onClick={() => setRole(ws.role)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-orchard-700 text-white shadow-sm"
                        : "text-orchard-800 hover:bg-orchard-50"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{ws.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 hidden border-t border-orchard-100 pt-3 lg:block">
              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-orchard-700 hover:bg-orchard-50"
              >
                <UserCog className="h-4 w-4" />
                Account & Settings
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/60 pb-5 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mango-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-mango-800">
                {roleLabel} · Interactive Demo
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-orchard-900 sm:text-3xl">
                {title}
              </h1>
              <p className="mt-1 text-sm text-orchard-900/65">{subtitle}</p>
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
