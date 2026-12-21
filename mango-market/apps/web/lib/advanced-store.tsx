"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useStore } from "./store";
import type {
  BidEvent,
  ChatConversation,
  DeliveryPartner,
  ExportDocumentItem,
  ExportOrderItem,
  GpsPoint,
  QualityCertificateItem,
  StorageBooking,
  StorageFacility,
} from "./types";
import { generateId } from "./utils";

const INITIAL_STORAGE_FACILITIES: StorageFacility[] = [
  {
    id: "st-ratnagiri-1",
    name: "Konkan ColdPack & Ripening Hub",
    facilityType: "cold_storage",
    state: "Maharashtra",
    district: "Ratnagiri",
    address: "MIDC Agro Park, Plot C-14, Ratnagiri",
    capacityKg: 80000,
    availableCapacityKg: 52000,
    ratePerKgPerDay: 0.65,
    tempRange: "12°C – 14°C",
    certifications: ["APEDA Approved", "ISO 22000"],
    contactPhone: "+91 2352 000 112",
  },
  {
    id: "st-gir-2",
    name: "Saurashtra Kesar Packhouse",
    facilityType: "packhouse",
    state: "Gujarat",
    district: "Junagadh",
    address: "Talala Gir Highway, Sector 2",
    capacityKg: 120000,
    availableCapacityKg: 74500,
    ratePerKgPerDay: 0.5,
    tempRange: "11°C – 13°C",
    certifications: ["Hot-Water Treatment", "FSSAI"],
    contactPhone: "+91 2877 000 448",
  },
  {
    id: "st-vij-3",
    name: "Krishna Reefer & Ripening Chambers",
    facilityType: "ripening_chamber",
    state: "Andhra Pradesh",
    district: "NTR (Vijayawada)",
    address: "Nuzvid Agro Logistics Zone, NH-16",
    capacityKg: 150000,
    availableCapacityKg: 98000,
    ratePerKgPerDay: 0.45,
    tempRange: "13°C – 20°C (ethylene-free)",
    certifications: ["GlobalG.A.P. Partner", "APEDA"],
    contactPhone: "+91 866 000 721",
  },
  {
    id: "st-blr-4",
    name: "Deccan Export Cold Terminal",
    facilityType: "cold_storage",
    state: "Karnataka",
    district: "Bengaluru Urban",
    address: "Devanahalli Air Cargo Link Road",
    capacityKg: 60000,
    availableCapacityKg: 31000,
    ratePerKgPerDay: 0.85,
    tempRange: "8°C – 13°C",
    certifications: ["Air-Cargo Pre-cool", "BRCGS"],
    contactPhone: "+91 80 0000 905",
  },
];

const INITIAL_PARTNERS: DeliveryPartner[] = [
  {
    id: "dp-1",
    companyName: "Konkan ColdLine Logistics",
    serviceStates: ["Maharashtra", "Karnataka", "Goa"],
    refrigerated: true,
    vehicleCount: 18,
    rating: 4.8,
    verified: true,
    contactPhone: "+91 98220 00101",
  },
  {
    id: "dp-2",
    companyName: "Deccan Reefer Express",
    serviceStates: ["Andhra Pradesh", "Telangana", "Karnataka", "Tamil Nadu"],
    refrigerated: true,
    vehicleCount: 24,
    rating: 4.7,
    verified: true,
    contactPhone: "+91 94400 00202",
  },
  {
    id: "dp-3",
    companyName: "Gir Freight Carriers",
    serviceStates: ["Gujarat", "Maharashtra", "Delhi", "Rajasthan"],
    refrigerated: false,
    vehicleCount: 31,
    rating: 4.5,
    verified: false,
    contactPhone: "+91 97250 00303",
  },
];

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: "conv-1",
    peerName: "Rajesh Desai · Konkan Crown Orchards",
    peerRole: "Farmer",
    listingId: "lst-alphonso-01",
    listingTitle: "GI Ratnagiri Alphonso — Export A+ Crates",
    unread: 1,
    messages: [
      {
        id: "m-1",
        sender: "me",
        senderName: "Aarav Sharma",
        body: "Hi Rajesh, can you confirm whether 250 kg of Export A+ Alphonso is available for Friday dispatch?",
        timestamp: "2026-12-19T08:15:00Z",
      },
      {
        id: "m-2",
        sender: "other",
        senderName: "Rajesh Desai",
        body: "Yes! We have 1,450 kg in cold room #2 at 75% maturity. Packing in 10 kg foam-netted cartons takes 1 day.",
        timestamp: "2026-12-19T09:05:00Z",
      },
    ],
  },
  {
    id: "conv-2",
    peerName: "Venkata Reddy · Krishna Fresh Agro",
    peerRole: "Exporter",
    listingId: "lst-banganapalli-03",
    listingTitle: "Nuzvid Banganapalli — Pre-Cooled Retail Lot",
    unread: 0,
    messages: [
      {
        id: "m-21",
        sender: "other",
        senderName: "Venkata Reddy",
        body: "We countered your 500 kg bid at ₹112/kg including pre-cooling. Let us know if you want to lock the lot.",
        timestamp: "2026-12-18T16:25:00Z",
      },
    ],
  },
];

export const EXPORT_COUNTRY_TEMPLATES: Record<string, { title: string; type: string; required: boolean }[]> = {
  UAE: [
    { type: "commercial_invoice", title: "Commercial Invoice", required: true },
    { type: "packing_list", title: "Packing List", required: true },
    { type: "phytosanitary_cert", title: "Phytosanitary Certificate (DPPQS)", required: true },
    { type: "certificate_of_origin", title: "Certificate of Origin", required: true },
  ],
  EU: [
    { type: "commercial_invoice", title: "Commercial Invoice", required: true },
    { type: "packing_list", title: "Packing List", required: true },
    { type: "phytosanitary_cert", title: "Phytosanitary Certificate (Hot Water Treated)", required: true },
    { type: "mrl_test_report", title: "Pesticide MRL Lab Report", required: true },
    { type: "global_gap", title: "GlobalG.A.P. Certificate", required: false },
  ],
  USA: [
    { type: "commercial_invoice", title: "Commercial Invoice", required: true },
    { type: "irradiation_cert", title: "USDA-APHIS Irradiation Certificate", required: true },
    { type: "phytosanitary_cert", title: "Phytosanitary Certificate", required: true },
    { type: "fda_prior_notice", title: "FDA Prior Notice Filing", required: true },
  ],
  UK: [
    { type: "commercial_invoice", title: "Commercial Invoice", required: true },
    { type: "packing_list", title: "Packing List", required: true },
    { type: "phytosanitary_cert", title: "UK Phytosanitary Certificate (IPAFFS)", required: true },
    { type: "mrl_test_report", title: "Residue MRL Test Report", required: true },
  ],
  JAPAN: [
    { type: "commercial_invoice", title: "Commercial Invoice", required: true },
    { type: "vht_certificate", title: "Vapour Heat Treatment (VHT) Certificate", required: true },
    { type: "phytosanitary_cert", title: "Phytosanitary Certificate", required: true },
  ],
};

const INITIAL_EXPORTS: ExportOrderItem[] = [
  {
    id: "exp-1",
    exportNumber: "EXP-2026-4410",
    buyerCompany: "GulfFresh Produce LLC",
    destinationCountry: "UAE",
    destinationPort: "Jebel Ali / DXB Air Cargo",
    variety: "Alphonso",
    quantityKg: 1200,
    incoterms: "CIF",
    hsCode: "08045020",
    declaredValueUsd: 6400,
    transportMode: "air",
    status: "compliance_review",
    createdAt: "2026-12-17T08:30:00Z",
    documents: [
      { id: "ed-1", documentType: "commercial_invoice", title: "Commercial Invoice", required: true, status: "verified", referenceNumber: "INV-MM-4410" },
      { id: "ed-2", documentType: "packing_list", title: "Packing List", required: true, status: "uploaded", referenceNumber: "PKL-4410" },
      { id: "ed-3", documentType: "phytosanitary_cert", title: "Phytosanitary Certificate (DPPQS)", required: true, status: "under_review", referenceNumber: "PHY-MH-8821" },
      { id: "ed-4", documentType: "certificate_of_origin", title: "Certificate of Origin", required: true, status: "missing" },
    ],
  },
];

const INITIAL_CERTIFICATES: QualityCertificateItem[] = [
  {
    id: "cert-1",
    exportNumber: "EXP-2026-4410",
    certificateType: "APEDA Packhouse Compliance",
    certificateNumber: "APEDA-MH-2026-991",
    issuingAuthority: "APEDA India (Demo)",
    issuedOn: "2026-12-01",
    validUntil: "2027-06-30",
    status: "verified",
  },
  {
    id: "cert-2",
    exportNumber: "EXP-2026-4410",
    certificateType: "Residue-Free MRL Report",
    certificateNumber: "LAB-MRL-7712",
    issuingAuthority: "Konkan AgriLab (Demo)",
    issuedOn: "2026-12-15",
    validUntil: "2027-01-15",
    status: "pending",
  },
];

const INITIAL_BID_EVENTS: BidEvent[] = [
  {
    id: "be-1",
    bidId: "bid-1",
    actor: "Aarav Sharma",
    action: "placed",
    pricePerKg: 315,
    quantityKg: 250,
    note: "Looking for weekly 250 kg recurring dispatch through January.",
    timestamp: "2026-12-19T08:40:00Z",
  },
  {
    id: "be-2",
    bidId: "bid-2",
    actor: "Aarav Sharma",
    action: "placed",
    pricePerKg: 105,
    quantityKg: 500,
    note: "Bulk supermarket promotion order.",
    timestamp: "2026-12-18T11:20:00Z",
  },
  {
    id: "be-3",
    bidId: "bid-2",
    actor: "Venkata Reddy",
    action: "countered",
    pricePerKg: 112,
    quantityKg: 500,
    note: "Counteroffer includes pre-cooling and crate netting.",
    timestamp: "2026-12-18T16:20:00Z",
  },
];

interface AdvancedState {
  bidEvents: BidEvent[];
  storageFacilities: StorageFacility[];
  storageBookings: StorageBooking[];
  deliveryPartners: DeliveryPartner[];
  gpsPoints: GpsPoint[];
  conversations: ChatConversation[];
  exportOrders: ExportOrderItem[];
  certificates: QualityCertificateItem[];
}

interface AdvancedContextValue extends AdvancedState {
  addBidEvent: (ev: Omit<BidEvent, "id" | "timestamp">) => void;
  bookStorage: (input: {
    facilityId: string;
    quantityKg: number;
    startDate: string;
    endDate: string;
    purpose: string;
  }) => { ok: boolean; error?: string };
  addDeliveryPartner: (input: Omit<DeliveryPartner, "id" | "rating" | "verified">) => void;
  togglePartnerVerified: (id: string) => void;
  recordGpsPoint: (input: Omit<GpsPoint, "id" | "recordedAt">) => void;
  sendChatMessage: (conversationId: string, body: string) => void;
  createConversation: (peerName: string, peerRole: string, body: string, listingTitle?: string) => string;
  createExportOrder: (input: {
    buyerCompany: string;
    destinationCountry: string;
    destinationPort: string;
    variety: string;
    quantityKg: number;
    incoterms: ExportOrderItem["incoterms"];
    transportMode: "air" | "sea";
    declaredValueUsd: number;
  }) => void;
  updateExportDocStatus: (
    exportOrderId: string,
    docId: string,
    status: ExportDocumentItem["status"],
    referenceNumber?: string
  ) => void;
  addCertificate: (input: Omit<QualityCertificateItem, "id" | "status">) => void;
}

const STORAGE_KEY = "mango-market-advanced-v1";

const AdvancedContext = createContext<AdvancedContextValue | null>(null);

export function AdvancedStoreProvider({ children }: { children: React.ReactNode }) {
  const { user, pushToast } = useStore();
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<AdvancedState>({
    bidEvents: INITIAL_BID_EVENTS,
    storageFacilities: INITIAL_STORAGE_FACILITIES,
    storageBookings: [],
    deliveryPartners: INITIAL_PARTNERS,
    gpsPoints: [],
    conversations: INITIAL_CONVERSATIONS,
    exportOrders: INITIAL_EXPORTS,
    certificates: INITIAL_CERTIFICATES,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AdvancedState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  const addBidEvent = useCallback((ev: Omit<BidEvent, "id" | "timestamp">) => {
    setState((prev) => ({
      ...prev,
      bidEvents: [{ ...ev, id: generateId("be"), timestamp: new Date().toISOString() }, ...prev.bidEvents],
    }));
  }, []);

  const bookStorage = useCallback(
    (input: { facilityId: string; quantityKg: number; startDate: string; endDate: string; purpose: string }) => {
      const facility = state.storageFacilities.find((f) => f.id === input.facilityId);
      if (!facility) return { ok: false, error: "Facility not found." };
      if (input.quantityKg <= 0) return { ok: false, error: "Quantity must be greater than 0." };
      if (input.quantityKg > facility.availableCapacityKg) {
        return {
          ok: false,
          error: `Only ${facility.availableCapacityKg.toLocaleString("en-IN")} kg capacity available.`,
        };
      }
      if (input.endDate < input.startDate) {
        return { ok: false, error: "End date must be on or after start date." };
      }
      const days = Math.max(
        1,
        Math.round((new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) / 86400000) + 1
      );
      const quoted = Math.round(input.quantityKg * facility.ratePerKgPerDay * days);
      const booking: StorageBooking = {
        id: generateId("sb"),
        facilityId: facility.id,
        facilityName: facility.name,
        quantityKg: input.quantityKg,
        startDate: input.startDate,
        endDate: input.endDate,
        quotedAmount: quoted,
        purpose: input.purpose,
        status: "confirmed",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        storageFacilities: prev.storageFacilities.map((f) =>
          f.id === facility.id
            ? { ...f, availableCapacityKg: Math.max(0, f.availableCapacityKg - input.quantityKg) }
            : f
        ),
        storageBookings: [booking, ...prev.storageBookings],
      }));
      pushToast({
        title: "Cold storage capacity reserved",
        description: `${input.quantityKg} kg at ${facility.name} · ₹${quoted.toLocaleString("en-IN")}`,
        variant: "success",
      });
      return { ok: true };
    },
    [state.storageFacilities, pushToast]
  );

  const addDeliveryPartner = useCallback(
    (input: Omit<DeliveryPartner, "id" | "rating" | "verified">) => {
      setState((prev) => ({
        ...prev,
        deliveryPartners: [
          { ...input, id: generateId("dp"), rating: 0, verified: false },
          ...prev.deliveryPartners,
        ],
      }));
      pushToast({ title: "Delivery partner added", description: "Pending verification review.", variant: "success" });
    },
    [pushToast]
  );

  const togglePartnerVerified = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      deliveryPartners: prev.deliveryPartners.map((p) =>
        p.id === id ? { ...p, verified: !p.verified } : p
      ),
    }));
  }, []);

  const recordGpsPoint = useCallback(
    (input: Omit<GpsPoint, "id" | "recordedAt">) => {
      if (!input.consentConfirmed) {
        pushToast({ title: "Driver consent required", description: "Confirm location-sharing consent first.", variant: "warning" });
        return;
      }
      setState((prev) => ({
        ...prev,
        gpsPoints: [
          { ...input, id: generateId("gps"), recordedAt: new Date().toISOString() },
          ...prev.gpsPoints,
        ],
      }));
      pushToast({ title: "GPS telemetry point saved", description: `${input.latitude}, ${input.longitude}`, variant: "success" });
    },
    [pushToast]
  );

  const sendChatMessage = useCallback(
    (conversationId: string, body: string) => {
      if (!body.trim()) return;
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unread: 0,
                messages: [
                  ...c.messages,
                  {
                    id: generateId("msg"),
                    sender: "me",
                    senderName: user.fullName,
                    body: body.trim(),
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : c
        ),
      }));
    },
    [user.fullName]
  );

  const createConversation = useCallback(
    (peerName: string, peerRole: string, body: string, listingTitle?: string) => {
      const id = generateId("conv");
      const newConv: ChatConversation = {
        id,
        peerName,
        peerRole,
        listingTitle,
        unread: 0,
        messages: [
          {
            id: generateId("msg"),
            sender: "me",
            senderName: user.fullName,
            body: body.trim(),
            timestamp: new Date().toISOString(),
          },
        ],
      };
      setState((prev) => ({ ...prev, conversations: [newConv, ...prev.conversations] }));
      pushToast({ title: "Conversation started", description: `Messaged ${peerName}.`, variant: "success" });
      return id;
    },
    [user.fullName, pushToast]
  );

  const createExportOrder = useCallback(
    (input: {
      buyerCompany: string;
      destinationCountry: string;
      destinationPort: string;
      variety: string;
      quantityKg: number;
      incoterms: ExportOrderItem["incoterms"];
      transportMode: "air" | "sea";
      declaredValueUsd: number;
    }) => {
      const template =
        EXPORT_COUNTRY_TEMPLATES[input.destinationCountry.toUpperCase()] ??
        EXPORT_COUNTRY_TEMPLATES.UAE;
      const exportNumber = `EXP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
      const order: ExportOrderItem = {
        id: generateId("exp"),
        exportNumber,
        buyerCompany: input.buyerCompany,
        destinationCountry: input.destinationCountry,
        destinationPort: input.destinationPort,
        variety: input.variety,
        quantityKg: input.quantityKg,
        incoterms: input.incoterms,
        hsCode: "08045020",
        declaredValueUsd: input.declaredValueUsd,
        transportMode: input.transportMode,
        status: "compliance_review",
        createdAt: new Date().toISOString(),
        documents: template.map((d) => ({
          id: generateId("ed"),
          documentType: d.type,
          title: d.title,
          required: d.required,
          status: "missing",
        })),
      };
      setState((prev) => ({ ...prev, exportOrders: [order, ...prev.exportOrders] }));
      pushToast({
        title: `Export order ${exportNumber} created`,
        description: `Auto-generated ${order.documents.length} compliance documents for ${input.destinationCountry}.`,
        variant: "success",
      });
    },
    [pushToast]
  );

  const updateExportDocStatus = useCallback(
    (
      exportOrderId: string,
      docId: string,
      status: ExportDocumentItem["status"],
      referenceNumber?: string
    ) => {
      setState((prev) => ({
        ...prev,
        exportOrders: prev.exportOrders.map((o) => {
          if (o.id !== exportOrderId) return o;
          const docs = o.documents.map((d) =>
            d.id === docId ? { ...d, status, referenceNumber: referenceNumber ?? d.referenceNumber } : d
          );
          const allRequiredVerified = docs
            .filter((d) => d.required)
            .every((d) => d.status === "verified");
          return {
            ...o,
            documents: docs,
            status: allRequiredVerified ? "certified" : "compliance_review",
          };
        }),
      }));
      pushToast({ title: `Document marked ${status.replace("_", " ")}`, variant: "success" });
    },
    [pushToast]
  );

  const addCertificate = useCallback(
    (input: Omit<QualityCertificateItem, "id" | "status">) => {
      setState((prev) => ({
        ...prev,
        certificates: [{ ...input, id: generateId("cert"), status: "pending" }, ...prev.certificates],
      }));
      pushToast({ title: "Quality certificate recorded", variant: "success" });
    },
    [pushToast]
  );

  return (
    <AdvancedContext.Provider
      value={{
        ...state,
        addBidEvent,
        bookStorage,
        addDeliveryPartner,
        togglePartnerVerified,
        recordGpsPoint,
        sendChatMessage,
        createConversation,
        createExportOrder,
        updateExportDocStatus,
        addCertificate,
      }}
    >
      {children}
    </AdvancedContext.Provider>
  );
}

export function useAdvancedStore() {
  const ctx = useContext(AdvancedContext);
  if (!ctx) throw new Error("useAdvancedStore must be used inside AdvancedStoreProvider");
  return ctx;
}
