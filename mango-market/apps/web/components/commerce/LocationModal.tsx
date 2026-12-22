"use client";

import { useState } from "react";
import { Check, MapPin, Search, X } from "lucide-react";
import {
  PRESET_LOCATIONS,
  useQuickCommerce,
  type DeliveryCity,
} from "@/lib/quick-commerce";
import { cn } from "@/lib/utils";

export function LocationModal() {
  const { location, setLocation, locationModalOpen, closeLocationModal } =
    useQuickCommerce();
  const [search, setSearch] = useState("");
  const [customPin, setCustomPin] = useState("");

  if (!locationModalOpen) return null;

  const filtered = PRESET_LOCATIONS.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.city.toLowerCase().includes(q) ||
      l.area.toLowerCase().includes(q) ||
      l.pincode.includes(q)
    );
  });

  function selectCity(loc: DeliveryCity) {
    setLocation(loc);
    closeLocationModal();
  }

  function handleCustomPin(e: React.FormEvent) {
    e.preventDefault();
    const pin = customPin.replace(/\D/g, "").slice(0, 6);
    if (pin.length !== 6) return;
    setLocation({
      city: "Custom Location",
      area: `PIN ${pin}`,
      pincode: pin,
      expressEta: "Next day",
      hubName: "Regional Cold Hub (Demo)",
    });
    setCustomPin("");
    closeLocationModal();
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-orchard-950/60 backdrop-blur-[2px]"
        onClick={closeLocationModal}
      />
      <div className="animate-fade-up relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-orchard-900">
              Select Delivery Location
            </h2>
            <p className="text-xs text-orchard-900/55">
              See cold-hub dispatch windows near you (demo)
            </p>
          </div>
          <button
            type="button"
            onClick={closeLocationModal}
            aria-label="Close location modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-orchard-900/55 hover:bg-orchard-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, area, or pincode..."
              className="input pl-9 text-xs"
            />
          </div>

          <div className="max-h-60 divide-y divide-orchard-50 overflow-y-auto rounded-xl border border-orchard-100">
            {filtered.map((loc) => {
              const active =
                loc.pincode === location.pincode && loc.city === location.city;
              return (
                <button
                  key={loc.pincode}
                  type="button"
                  onClick={() => selectCity(loc)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition hover:bg-orchard-50",
                    active && "bg-orchard-50/70"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 shrink-0 text-orchard-700" />
                    <div>
                      <p className="text-xs font-bold text-orchard-900">
                        {loc.city} · {loc.pincode}
                      </p>
                      <p className="text-[11px] text-orchard-900/55">
                        {loc.area} · {loc.expressEta} dispatch
                      </p>
                    </div>
                  </div>
                  {active && <Check className="h-4 w-4 text-orchard-700" />}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCustomPin} className="flex gap-2">
            <input
              value={customPin}
              onChange={(e) => setCustomPin(e.target.value)}
              placeholder="Or enter 6-digit PIN code"
              maxLength={6}
              className="input flex-1 text-xs tabular-nums"
            />
            <button
              type="submit"
              disabled={customPin.replace(/\D/g, "").length !== 6}
              className="btn-primary px-4 py-2 text-xs"
            >
              Set PIN
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
