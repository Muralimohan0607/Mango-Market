"use client";

import { useEffect, useRef, useState } from "react";

interface SplashParticle {
  id: string;
  kind: "mango" | "droplet";
  dx: number;
  dy: number;
  dropY: number;
  size: number;
  rotate: number;
  duration: number;
  delay: number;
  color: string;
}

interface SplashBurst {
  id: number;
  x: number;
  y: number;
  particles: SplashParticle[];
}

const DROPLET_COLORS = ["#f59e0b", "#fbbf24", "#f97316", "#fcd34d", "#ea580c", "#fb923c"];
const MAX_ACTIVE_BURSTS = 6;

function MiniMangoSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-sm"
    >
      <defs>
        <radialGradient id="splashMangoBody" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="52%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
      </defs>
      {/* Leaf */}
      <path
        d="M19 9C22.5 4.2 28.5 4.2 30 6.5C27.5 10.2 23 11.2 19 9Z"
        fill="#15803d"
      />
      {/* Stem */}
      <path
        d="M18 10C18 7.5 19 5.8 20.5 4.8"
        stroke="#713f12"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Mango body */}
      <path
        d="M18 9.5C11.5 9.5 6.8 14.4 7.2 21.4C7.6 27.6 12.6 31.8 18.2 31.8C24 31.8 28.6 27.2 28.4 20.6C28.2 14.2 24.4 9.5 18 9.5Z"
        fill="url(#splashMangoBody)"
      />
      {/* Glossy droplet highlight */}
      <ellipse
        cx="13.2"
        cy="17.2"
        rx="2.3"
        ry="4.2"
        transform="rotate(-22 13.2 17.2)"
        fill="rgba(255,255,255,0.48)"
      />
    </svg>
  );
}

export function MangoSplashOverlay() {
  const [bursts, setBursts] = useState<SplashBurst[]>([]);
  const nextIdRef = useRef(1);
  const lastTapRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    function handlePointerDown(ev: PointerEvent) {
      // Only primary click/touch, skip text input typing
      if (ev.button !== 0 && ev.pointerType === "mouse") return;
      const now = Date.now();
      if (now - lastTapRef.current < 85) return;
      lastTapRef.current = now;

      const target = ev.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const id = nextIdRef.current++;
      const particles: SplashParticle[] = [];

      // 7 water-droplet style mango juice splashes fanning outward & upward
      const dropletCount = 7;
      for (let i = 0; i < dropletCount; i += 1) {
        const angle = ((Math.PI * 2) / dropletCount) * i + (Math.random() - 0.5) * 0.45;
        const speed = 34 + Math.random() * 44;
        const dx = Math.cos(angle) * speed;
        const dy = Math.sin(angle) * speed - 22;
        particles.push({
          id: `${id}-d-${i}`,
          kind: "droplet",
          dx,
          dy,
          dropY: dy + 42 + Math.random() * 24,
          size: 6 + Math.random() * 7,
          rotate: (Math.atan2(dy, dx) * 180) / Math.PI + 90,
          duration: 560 + Math.random() * 200,
          delay: Math.random() * 45,
          color: DROPLET_COLORS[i % DROPLET_COLORS.length],
        });
      }

      // 3 miniature flying Alphonso mangoes popping outward like droplets
      const mangoCount = 3;
      for (let i = 0; i < mangoCount; i += 1) {
        const spread = (-0.9 + i * 0.9 + (Math.random() - 0.5) * 0.35) * (Math.PI / 2);
        const speed = 52 + Math.random() * 34;
        const dx = Math.sin(spread) * speed;
        const dy = -Math.abs(Math.cos(spread)) * speed - 18;
        particles.push({
          id: `${id}-m-${i}`,
          kind: "mango",
          dx,
          dy,
          dropY: dy + 56 + Math.random() * 22,
          size: 16 + Math.random() * 7,
          rotate: (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 90),
          duration: 720 + Math.random() * 140,
          delay: i * 30,
          color: "#f59e0b",
        });
      }

      setBursts((prev) => [...prev.slice(-(MAX_ACTIVE_BURSTS - 1)), { id, x: ev.clientX, y: ev.clientY, particles }]);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 950);
    }

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
    >
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="absolute"
          style={{ left: burst.x, top: burst.y }}
        >
          {/* Water-droplet ripple ring */}
          <span className="mango-splash-ring" />

          {burst.particles.map((p) => {
            const cssVars = {
              ["--mx" as string]: `${Math.round(p.dx)}px`,
              ["--my" as string]: `${Math.round(p.dy)}px`,
              ["--mdrop" as string]: `${Math.round(p.dropY)}px`,
              ["--mrot" as string]: `${Math.round(p.rotate)}deg`,
              animationDuration: `${Math.round(p.duration)}ms`,
              animationDelay: `${Math.round(p.delay)}ms`,
            } as React.CSSProperties;

            if (p.kind === "mango") {
              return (
                <span
                  key={p.id}
                  className="mango-splash-fruit"
                  style={cssVars}
                >
                  <MiniMangoSvg size={Math.round(p.size)} />
                </span>
              );
            }

            return (
              <span
                key={p.id}
                className="mango-splash-droplet"
                style={{
                  ...cssVars,
                  width: `${Math.round(p.size)}px`,
                  height: `${Math.round(p.size * 1.35)}px`,
                  background: `radial-gradient(circle at 35% 30%, #fef08a 0%, ${p.color} 68%, #c2410c 100%)`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
