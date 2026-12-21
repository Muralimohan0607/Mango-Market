"use client";

import { CheckCircle2, Info, AlertTriangle, X, XCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const VARIANT_MAP = {
  success: {
    icon: CheckCircle2,
    classes: "border-orchard-200 bg-white text-orchard-900",
    iconClass: "text-orchard-600",
  },
  error: {
    icon: XCircle,
    classes: "border-red-200 bg-white text-red-900",
    iconClass: "text-red-600",
  },
  warning: {
    icon: AlertTriangle,
    classes: "border-mango-300 bg-mango-50 text-mango-900",
    iconClass: "text-mango-600",
  },
  info: {
    icon: Info,
    classes: "border-sky-200 bg-white text-slate-900",
    iconClass: "text-sky-600",
  },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const meta = VARIANT_MAP[toast.variant];
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            className={cn(
              "animate-slide-in flex items-start gap-3 rounded-2xl border p-3.5 shadow-card",
              meta.classes
            )}
          >
            <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", meta.iconClass)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs opacity-75">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 opacity-50 transition hover:bg-black/5 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
