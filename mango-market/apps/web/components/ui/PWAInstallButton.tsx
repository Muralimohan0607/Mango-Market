"use client";

import { useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "@/lib/use-pwa-install";
import { cn } from "@/lib/utils";

interface PWAInstallButtonProps {
  variant?: "primary" | "compact";
  alwaysShowGuide?: boolean;
  className?: string;
}

export function PWAInstallButton({
  variant = "compact",
  alwaysShowGuide = false,
  className,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = variant === "primary" ? "Install Mobile App" : "Install App";

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={cn(
          variant === "primary"
            ? "btn-mango w-full justify-center"
            : "inline-flex items-center gap-1.5 rounded-xl bg-orchard-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-orchard-800",
          className
        )}
      >
        <Download className="h-3.5 w-3.5" />
        {label}
      </button>
    );
  }

  if (!isIOS && !alwaysShowGuide) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={cn(
          variant === "primary"
            ? "btn-mango w-full justify-center"
            : "inline-flex items-center gap-1.5 rounded-xl border border-orchard-200 bg-white px-3 py-1.5 text-xs font-bold text-orchard-800 transition hover:bg-orchard-50",
          className
        )}
      >
        <Smartphone className="h-3.5 w-3.5" />
        {isIOS ? "Install on iOS" : label}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setShowGuide(false)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Mango Market"
                  className="h-11 w-11 rounded-xl border border-orchard-100"
                />
                <div>
                  <h3 className="text-base font-extrabold text-orchard-900">
                    Install Mango Market
                  </h3>
                  <p className="text-xs text-orchard-900/60">
                    Add directly to your phone&apos;s home screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1 text-orchard-900/50 hover:bg-orchard-50 hover:text-orchard-900"
                aria-label="Close install guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-orchard-900/80">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    1
                  </span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1"><Share className="h-3.5 w-3.5" /> Share</strong> button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong> to launch Mango Market full-screen.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-orchard-900/80">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    1
                  </span>
                  <span>
                    Open this app URL in <strong>Chrome</strong> (Android) or <strong>Safari</strong> (iOS).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    2
                  </span>
                  <span>
                    Tap the browser menu and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-bold text-orchard-800">
                    3
                  </span>
                  <span>
                    Mango Market installs as a standalone home-screen app.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-primary mt-5 w-full justify-center text-xs"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
