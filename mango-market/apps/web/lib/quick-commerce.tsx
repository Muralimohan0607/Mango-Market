"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface DeliveryCity {
  city: string;
  area: string;
  pincode: string;
  expressEta: string;
  hubName: string;
}

export type DeliverySlot = "express" | "morning" | "next_day";

export const PRESET_LOCATIONS: DeliveryCity[] = [
  {
    city: "Bengaluru",
    area: "Yeshwanthpur APMC",
    pincode: "560022",
    expressEta: "2–4 hrs",
    hubName: "Bengaluru Cold Hub (Demo)",
  },
  {
    city: "Mumbai",
    area: "Vashi / Bandra West",
    pincode: "400050",
    expressEta: "2–3 hrs",
    hubName: "Konkan Express Hub (Demo)",
  },
  {
    city: "Hyderabad",
    area: "Jubilee Hills",
    pincode: "500033",
    expressEta: "2–4 hrs",
    hubName: "Nuzvid Link Hub (Demo)",
  },
  {
    city: "Pune",
    area: "Baner / Market Yard",
    pincode: "411045",
    expressEta: "3–4 hrs",
    hubName: "Pune Cold-Chain Hub (Demo)",
  },
  {
    city: "New Delhi",
    area: "Azadpur / Saket",
    pincode: "110017",
    expressEta: "3–5 hrs",
    hubName: "NCR Ripening Hub (Demo)",
  },
  {
    city: "Chennai",
    area: "Adyar / Koyambedu",
    pincode: "600020",
    expressEta: "3–4 hrs",
    hubName: "Chennai Fresh Hub (Demo)",
  },
  {
    city: "Ahmedabad",
    area: "Navrangpura",
    pincode: "380009",
    expressEta: "2–4 hrs",
    hubName: "Gir Dispatch Hub (Demo)",
  },
];

export const DELIVERY_SLOTS: {
  id: DeliverySlot;
  label: string;
  window: string;
  feeNote: string;
}[] = [
  {
    id: "express",
    label: "Express Hub Dispatch",
    window: "Within 2–4 hrs",
    feeNote: "Same-day cold hub",
  },
  {
    id: "morning",
    label: "Morning Slot",
    window: "Tomorrow · 7–10 AM",
    feeNote: "Orchard fresh batch",
  },
  {
    id: "next_day",
    label: "Afternoon Crate",
    window: "Tomorrow · 2–6 PM",
    feeNote: "Bulk crate friendly",
  },
];

const STORAGE_KEY = "mm_quick_commerce_v1";

interface QuickCommerceContextValue {
  location: DeliveryCity;
  setLocation: (loc: DeliveryCity) => void;
  slot: DeliverySlot;
  setSlot: (slot: DeliverySlot) => void;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  locationModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
}

const QuickCommerceContext = createContext<QuickCommerceContextValue | null>(
  null
);

export function QuickCommerceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [location, setLocationState] = useState<DeliveryCity>(
    PRESET_LOCATIONS[0]
  );
  const [slot, setSlotState] = useState<DeliverySlot>("express");
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          location?: DeliveryCity;
          slot?: DeliverySlot;
        };
        if (parsed.location?.city && parsed.location?.pincode) {
          setLocationState(parsed.location);
        }
        if (
          parsed.slot === "express" ||
          parsed.slot === "morning" ||
          parsed.slot === "next_day"
        ) {
          setSlotState(parsed.slot);
        }
      }
    } catch {
      // ignore storage read errors
    }
  }, []);

  const persist = useCallback(
    (nextLoc: DeliveryCity, nextSlot: DeliverySlot) => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ location: nextLoc, slot: nextSlot })
        );
      } catch {
        // ignore storage errors
      }
    },
    []
  );

  const setLocation = useCallback(
    (loc: DeliveryCity) => {
      setLocationState(loc);
      persist(loc, slot);
    },
    [persist, slot]
  );

  const setSlot = useCallback(
    (nextSlot: DeliverySlot) => {
      setSlotState(nextSlot);
      persist(location, nextSlot);
    },
    [persist, location]
  );

  return (
    <QuickCommerceContext.Provider
      value={{
        location,
        setLocation,
        slot,
        setSlot,
        cartDrawerOpen,
        openCartDrawer: () => setCartDrawerOpen(true),
        closeCartDrawer: () => setCartDrawerOpen(false),
        locationModalOpen,
        openLocationModal: () => setLocationModalOpen(true),
        closeLocationModal: () => setLocationModalOpen(false),
      }}
    >
      {children}
    </QuickCommerceContext.Provider>
  );
}

export function useQuickCommerce() {
  const ctx = useContext(QuickCommerceContext);
  if (!ctx) {
    throw new Error(
      "useQuickCommerce must be used within QuickCommerceProvider"
    );
  }
  return ctx;
}
