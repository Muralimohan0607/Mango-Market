"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type MangoShape = "ovate" | "oblong" | "roundish" | "elliptical";

interface BotanicalSpec {
  shape: MangoShape;
  bgFrom: string;
  bgTo: string;
  bodyFrom: string;
  bodyMid: string;
  bodyTo: string;
  blush?: string;
  speckles?: boolean;
  caption: string;
}

const VARIETY_BOTANICAL_SPECS: Record<string, BotanicalSpec> = {
  "var-bombai": {
    shape: "ovate",
    bgFrom: "#fef9c3",
    bgTo: "#fde68a",
    bodyFrom: "#fde047",
    bodyMid: "#facc15",
    bodyTo: "#d97706",
    caption: "Ovate · Yellow",
  },
  "var-bombay-green": {
    shape: "oblong",
    bgFrom: "#dcfce7",
    bgTo: "#bbf7d0",
    bodyFrom: "#4ade80",
    bodyMid: "#16a34a",
    bodyTo: "#166534",
    caption: "Ovate Oblong · Spinach Green",
  },
  "var-fernandin": {
    shape: "ovate",
    bgFrom: "#fef3c7",
    bgTo: "#ffe4e6",
    bodyFrom: "#fde047",
    bodyMid: "#f59e0b",
    bodyTo: "#c2410c",
    blush: "#e11d48",
    caption: "Oval · Yellow with Red Blush",
  },
  "var-kishen-bhog": {
    shape: "ovate",
    bgFrom: "#fef9c3",
    bgTo: "#fed7aa",
    bodyFrom: "#fef08a",
    bodyMid: "#f59e0b",
    bodyTo: "#b45309",
    caption: "Oval Oblique · Yellow",
  },
  "var-mankur": {
    shape: "ovate",
    bgFrom: "#fef3c7",
    bgTo: "#fde68a",
    bodyFrom: "#fde047",
    bodyMid: "#eab308",
    bodyTo: "#ca8a04",
    speckles: true,
    caption: "Ovate · Golden Yellow",
  },
  "var-mulgoa": {
    shape: "roundish",
    bgFrom: "#fef9c3",
    bgTo: "#ffedd5",
    bodyFrom: "#fde047",
    bodyMid: "#f59e0b",
    bodyTo: "#ea580c",
    caption: "Roundish Oblique · Yellow",
  },
  "var-vanraj": {
    shape: "oblong",
    bgFrom: "#fff1f2",
    bgTo: "#fef3c7",
    bodyFrom: "#fde047",
    bodyMid: "#f97316",
    bodyTo: "#b91c1c",
    blush: "#dc2626",
    caption: "Ovate Oblong · Jasper Red Blush",
  },
  "hyb-ratna": {
    shape: "ovate",
    bgFrom: "#ffedd5",
    bgTo: "#fef3c7",
    bodyFrom: "#fbbf24",
    bodyMid: "#f97316",
    bodyTo: "#c2410c",
    blush: "#ea580c",
    caption: "Spongy-Tissue Free · Hybrid",
  },
  "hyb-sindhu": {
    shape: "ovate",
    bgFrom: "#ffe4e6",
    bgTo: "#ffedd5",
    bodyFrom: "#fdba74",
    bodyMid: "#f97316",
    bodyTo: "#be123c",
    blush: "#e11d48",
    caption: "Thin Stone · Fibreless Hybrid",
  },
  "hyb-arka-aruna": {
    shape: "oblong",
    bgFrom: "#fef9c3",
    bgTo: "#ffe4e6",
    bodyFrom: "#facc15",
    bodyMid: "#eab308",
    bodyTo: "#a16207",
    blush: "#e11d48",
    caption: "Oblong · 500g Avg · IIHR Hybrid",
  },
  "hyb-arka-neelkiran": {
    shape: "elliptical",
    bgFrom: "#fefce8",
    bgTo: "#fef08a",
    bodyFrom: "#fef08a",
    bodyMid: "#f59e0b",
    bodyTo: "#d97706",
    caption: "Elliptical · Golden Yellow · IIHR",
  },
  "exo-pakistan": {
    shape: "oblong",
    bgFrom: "#dcfce7",
    bgTo: "#fef3c7",
    bodyFrom: "#86efac",
    bodyMid: "#eab308",
    bodyTo: "#15803d",
    caption: "South Asian Table Cultivars",
  },
  "exo-brazil": {
    shape: "roundish",
    bgFrom: "#fef3c7",
    bgTo: "#ede9fe",
    bodyFrom: "#c084fc",
    bodyMid: "#e11d48",
    bodyTo: "#7e22ce",
    blush: "#facc15",
    caption: "Table & Processing Lines",
  },
  "exo-usa": {
    shape: "roundish",
    bgFrom: "#e0f2fe",
    bgTo: "#ffe4e6",
    bodyFrom: "#facc15",
    bodyMid: "#ea580c",
    bodyTo: "#be123c",
    blush: "#dc2626",
    caption: "Global Export Cultivars",
  },
  "exo-west-indies": {
    shape: "elliptical",
    bgFrom: "#f3e8ff",
    bgTo: "#fef3c7",
    bodyFrom: "#fde047",
    bodyMid: "#84cc16",
    bodyTo: "#ea580c",
    blush: "#f43f5e",
    caption: "Caribbean Table Cultivar",
  },
};

const MANGO_PATH: Record<MangoShape, string> = {
  ovate:
    "M128,36 C158,36 178,60 175,92 C172,126 149,149 124,151 C101,152 84,132 82,102 C80,68 96,36 128,36 Z",
  oblong:
    "M130,28 C156,28 168,54 166,89 C164,124 148,151 128,154 C108,156 90,136 89,98 C88,60 103,28 130,28 Z",
  roundish:
    "M126,38 C163,36 184,65 180,98 C176,131 151,149 124,148 C94,147 75,123 76,91 C77,58 95,40 126,38 Z",
  elliptical:
    "M128,30 C158,32 172,62 169,93 C166,126 147,150 126,151 C104,152 87,128 87,94 C87,60 102,29 128,30 Z",
};

interface MangoVarietyArtProps {
  id: string;
  name: string;
  categoryLabel?: string;
  compact?: boolean;
  className?: string;
}

export function MangoVarietyArt({
  id,
  name,
  categoryLabel,
  compact = false,
  className,
}: MangoVarietyArtProps) {
  const uid = useId().replace(/:/g, "");
  const spec = VARIETY_BOTANICAL_SPECS[id] ?? VARIETY_BOTANICAL_SPECS["var-bombai"];
  const path = MANGO_PATH[spec.shape];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden",
        compact ? "h-24" : "h-36",
        className
      )}
      style={{
        background: `linear-gradient(135deg, ${spec.bgFrom} 0%, ${spec.bgTo} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 260 170"
        className="h-full w-full"
        role="img"
        aria-label={`${name} botanical mango illustration`}
      >
        <defs>
          <radialGradient id={`body-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={spec.bodyFrom} />
            <stop offset="55%" stopColor={spec.bodyMid} />
            <stop offset="100%" stopColor={spec.bodyTo} />
          </radialGradient>
          {spec.blush && (
            <radialGradient id={`blush-${uid}`} cx="62%" cy="28%" r="45%">
              <stop offset="0%" stopColor={spec.blush} stopOpacity="0.68" />
              <stop offset="100%" stopColor={spec.blush} stopOpacity="0" />
            </radialGradient>
          )}
          <linearGradient id={`leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
        </defs>

        {/* Soft orchard shadow halo */}
        <ellipse cx="132" cy="148" rx="46" ry="8" fill="#000000" opacity="0.12" />

        {/* Back mango silhouette */}
        <g transform="translate(-30 14) rotate(-18 128 92) scale(0.76)" opacity="0.82">
          <path d={path} fill={`url(#body-${uid})`} />
        </g>

        {/* Leaves & stem */}
        <path
          d="M128,36 C126,22 122,12 117,6"
          stroke="#5c3a21"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M125,24 C100,6 70,12 58,34 C82,42 108,36 125,24 Z"
          fill={`url(#leaf-${uid})`}
        />
        <path
          d="M128,25 C154,8 186,14 200,36 C174,44 146,38 128,25 Z"
          fill={`url(#leaf-${uid})`}
          opacity="0.92"
        />

        {/* Primary fruit */}
        <path d={path} fill={`url(#body-${uid})`} />
        {spec.blush && <path d={path} fill={`url(#blush-${uid})`} />}

        {/* Natural highlight */}
        <ellipse
          cx="112"
          cy="72"
          rx="12"
          ry="24"
          transform="rotate(-14 112 72)"
          fill="#ffffff"
          opacity="0.28"
        />

        {/* Rain spots for Mankur */}
        {spec.speckles && (
          <g fill="#422006" opacity="0.38">
            <circle cx="140" cy="70" r="2" />
            <circle cx="152" cy="88" r="1.7" />
            <circle cx="122" cy="112" r="2.2" />
            <circle cx="146" cy="116" r="1.6" />
            <circle cx="112" cy="96" r="1.5" />
            <circle cx="134" cy="98" r="1.9" />
          </g>
        )}
      </svg>

      {!compact && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
          <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-extrabold leading-tight drop-shadow-sm">
                {name}
              </p>
              <p className="truncate text-[10px] font-semibold text-white/90 drop-shadow-sm">
                {spec.caption}
              </p>
            </div>
            {categoryLabel && (
              <span className="shrink-0 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                {categoryLabel}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
