"use client";

import { cn } from "@/lib/utils";

/**
 * Stylized ripe Alphonso mango silhouette with subtle leaf and sheen.
 * Decorative inline SVG — no external asset dependencies.
 */
function MangoSilhouette({
  className,
  idSuffix,
}: {
  className?: string;
  idSuffix: string;
}) {
  const gradId = `mango-grad-${idSuffix}`;
  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      aria-hidden="true"
      className={cn("select-none", className)}
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="16" x2="68" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="48%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      {/* Stem */}
      <path
        d="M40 16 C40 9 43 6 47 5"
        stroke="#15803d"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Leaf */}
      <path
        d="M42 15 C52 7 65 9 67 18 C59 22 48 21 42 15 Z"
        fill="#22c55e"
      />
      <path
        d="M43 15 C51 14 59 15 65 17"
        stroke="#14532d"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* Mango body */}
      <path
        d="M40 17 C20 18 11 35 15 57 C19 77 35 90 48 87 C61 84 67 68 64 52 C61 36 58 17 40 17 Z"
        fill={`url(#${gradId})`}
      />
      {/* Glossy highlight */}
      <path
        d="M27 32 C22 42 23 56 28 66"
        stroke="#fef9c3"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Leaf-only SVG for subtle breeze drift.
 */
function MangoLeaf({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 26" fill="none" aria-hidden="true" className={className}>
      <path
        d="M2 15 C14 1 34 2 46 11 C35 23 16 24 2 15 Z"
        fill="#4ade80"
        fillOpacity="0.85"
      />
      <path
        d="M4 15 C16 12 31 11 43 12"
        stroke="#14532d"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

const FLOATERS = [
  { id: "f1", left: "4%", top: "14%", size: "w-11", opacity: "opacity-25", delay: "0s", duration: "6.4s", kind: "mango" as const },
  { id: "f2", left: "24%", top: "68%", size: "w-8", opacity: "opacity-20", delay: "1.2s", duration: "7.2s", kind: "leaf" as const },
  { id: "f3", left: "46%", top: "10%", size: "w-9", opacity: "opacity-20", delay: "0.7s", duration: "5.8s", kind: "leaf" as const },
  { id: "f4", left: "58%", top: "74%", size: "w-12", opacity: "opacity-20", delay: "1.8s", duration: "6.8s", kind: "mango" as const },
  { id: "f5", left: "86%", top: "12%", size: "w-10", opacity: "opacity-25", delay: "0.4s", duration: "6.2s", kind: "mango" as const },
  { id: "f6", left: "92%", top: "62%", size: "w-9", opacity: "opacity-20", delay: "2.1s", duration: "7.5s", kind: "leaf" as const },
];

/**
 * Ambient floating mangoes & leaves overlay.
 * Always pointer-events-none, aria-hidden, compositor-only transform animations.
 */
export function MangoAmbientLayer({
  variant = "hero",
}: {
  variant?: "hero" | "subtle";
}) {
  const items = variant === "hero" ? FLOATERS : FLOATERS.slice(0, 4);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Soft warm sunlit aura orbs */}
      <div className="mango-orb absolute -left-20 -top-24 h-64 w-64 rounded-full bg-mango-400/20 blur-3xl" />
      <div
        className="mango-orb absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-saffron-500/20 blur-3xl"
        style={{ animationDelay: "3s" }}
      />

      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "mango-float-item absolute",
            item.size,
            variant === "subtle" ? "opacity-15" : item.opacity
          )}
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.kind === "mango" ? (
            <MangoSilhouette idSuffix={`${variant}-${item.id}`} className="h-auto w-full" />
          ) : (
            <MangoLeaf className="h-auto w-full" />
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Hanging pair of ripe Alphonso mangoes gently swaying on a branch.
 */
export function MangoSwingingCluster({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none relative inline-flex items-start", className)}
    >
      <div className="mango-sway origin-top">
        <MangoSilhouette idSuffix="cluster-a" className="h-12 w-10 drop-shadow-md" />
      </div>
      <div
        className="mango-sway -ml-4 mt-2 origin-top"
        style={{ animationDelay: "0.9s" }}
      >
        <MangoSilhouette
          idSuffix="cluster-b"
          className="h-10 w-8 rotate-12 opacity-90 drop-shadow-md"
        />
      </div>
    </div>
  );
}
