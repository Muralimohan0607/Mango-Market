"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/use-pwa-install";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-mango-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg md:bottom-4">
      <WifiOff className="h-3.5 w-3.5" />
      Offline Mode — Using cached demo data.
    </div>
  );
}
