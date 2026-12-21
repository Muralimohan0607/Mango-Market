"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  Gavel,
  Package,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { NotificationCategory } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, timeAgo } from "@/lib/utils";

const CAT_META: Record<
  NotificationCategory,
  { label: string; icon: typeof Bell; bg: string; color: string }
> = {
  order: { label: "Order", icon: Package, bg: "bg-orchard-100", color: "text-orchard-700" },
  bid: { label: "Bid / Quote", icon: Gavel, bg: "bg-mango-100", color: "text-mango-700" },
  price_alert: {
    label: "Price Alert",
    icon: TrendingUp,
    bg: "bg-sky-100",
    color: "text-sky-700",
  },
  system: { label: "System", icon: Sparkles, bg: "bg-slate-100", color: "text-slate-700" },
};

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearNotifications,
  } = useStore();
  const [filter, setFilter] = useState<"all" | "unread" | NotificationCategory>("all");
  const { t } = useI18n();

  const filtered = useMemo(
    () =>
      notifications.filter((n) => {
        if (filter === "unread") return !n.read;
        if (filter !== "all" && n.category !== filter) return false;
        return true;
      }),
    [notifications, filter]
  );

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orchard-200/70 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-orchard-900">{t.notifications.title}</h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            {unreadNotifications} {t.notifications.unreadLabel}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={unreadNotifications === 0}
            onClick={markAllNotificationsRead}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4" />
            {t.notifications.markAllRead}
          </button>
          <button
            type="button"
            disabled={notifications.length === 0}
            onClick={clearNotifications}
            className="btn-ghost text-xs text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            {t.notifications.clearAll}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {(
          [
            ["all", t.notifications.filterAll],
            ["unread", t.notifications.filterUnread],
            ["order", t.notifications.filterOrders],
            ["bid", t.notifications.filterBids],
            ["price_alert", t.notifications.filterAlerts],
            ["system", t.notifications.filterSystem],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={cn(
              "shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
              filter === val
                ? "border-orchard-700 bg-orchard-700 text-white"
                : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-6 w-6" />}
            title="All caught up"
            description="No notifications match this filter right now."
            actionLabel="Go to Marketplace"
            actionHref="/marketplace"
          />
        ) : (
          filtered.map((n) => {
            const meta = CAT_META[n.category];
            const Icon = meta.icon;
            return (
              <div
                key={n.id}
                className={cn(
                  "card flex items-start gap-4 p-4 transition sm:p-5",
                  !n.read && "border-mango-300 bg-mango-50/40"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    meta.bg,
                    meta.color
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-orchard-900">{n.title}</p>
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-mango-500" title="Unread" />
                    )}
                    <span className="text-[11px] text-orchard-900/45">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-xs text-orchard-900/70">{n.message}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    {n.href && (
                      <Link
                        href={n.href}
                        onClick={() => markNotificationRead(n.id)}
                        className="font-bold text-orchard-700 hover:underline"
                      >
                        Open details →
                      </Link>
                    )}
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="font-semibold text-orchard-900/60 hover:text-orchard-900"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteNotification(n.id)}
                  aria-label="Delete notification"
                  className="rounded-lg p-1.5 text-orchard-900/40 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
