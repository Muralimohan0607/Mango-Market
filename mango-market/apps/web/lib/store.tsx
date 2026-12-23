"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BIDS,
  INITIAL_DISPUTES,
  INITIAL_LISTINGS,
  INITIAL_MARKET_PRICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRICE_ALERTS,
  INITIAL_REVIEWS,
  INITIAL_SELLERS,
  INITIAL_USER,
} from "./demo-data";
import type {
  AppNotification,
  AuditLog,
  BidEvent,
  BidRequest,
  BidStatus,
  CartItem,
  ChatConversation,
  DeliveryPartner,
  Dispute,
  ExportDocumentItem,
  ExportOrderItem,
  GpsPoint,
  ListingStatus,
  MangoListing,
  MarketPriceRecord,
  NotificationCategory,
  Order,
  OrderStatus,
  PriceAlert,
  QualityCertificateItem,
  Review,
  SellerProfile,
  StorageBooking,
  StorageFacility,
  TreatmentCartItem,
  TreatmentLiquidProduct,
  UserProfile,
  UserRole,
} from "./types";
import { TREATMENT_LIQUIDS } from "./crop-care-data";
import { generateId } from "./utils";
import { getApiBaseUrl, getStoredAccessToken, mangoApi } from "./api-client";

export type BackendStatus = "checking" | "live_db" | "api_no_db" | "offline";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

interface PersistedState {
  user: UserProfile;
  sellers: SellerProfile[];
  listings: MangoListing[];
  reviews: Review[];
  cart: CartItem[];
  treatmentCart: TreatmentCartItem[];
  wishlist: string[];
  orders: Order[];
  bids: BidRequest[];
  priceAlerts: PriceAlert[];
  disputes: Dispute[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
}

interface StoreContextValue extends PersistedState {
  marketPrices: MarketPriceRecord[];
  treatmentLiquids: TreatmentLiquidProduct[];
  hydrated: boolean;
  backendStatus: BackendStatus;
  backendMessage: string;
  refreshBackendStatus: () => Promise<void>;
  toasts: ToastMessage[];
  cartCount: number;
  wishlistCount: number;
  unreadNotifications: number;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;

  // User & role
  setRole: (role: UserRole) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;

  // Cart & wishlist
  addToCart: (listingId: string, quantityKg?: number) => boolean;
  updateCartQty: (listingId: string, quantityKg: number) => void;
  removeFromCart: (listingId: string) => void;
  addTreatmentToCart: (productId: string, quantity?: number) => boolean;
  updateTreatmentCartQty: (productId: string, quantity: number) => void;
  removeTreatmentFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (listingId: string) => void;

  // Orders & checkout
  placeOrdersFromCart: (input: {
    shippingAddress: string;
    paymentMethod: Order["paymentMethod"];
    promoCode?: string;
    paymentStatus?: Order["paymentStatus"];
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paymentMode?: Order["paymentMode"];
    paymentPlan?: Order["paymentPlan"];
    gstin?: string;
    bankReference?: string;
    escrowStatus?: Order["escrowStatus"];
  }) => { ok: boolean; error?: string; orderIds?: string[]; createdOrders?: Order[] };
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string, location?: string) => void;
  cancelOrder: (orderId: string) => void;
  recordOrderRefund: (orderId: string, refundId: string) => void;
  recordBillDelivery: (
    orderId: string,
    patch: Pick<
      Order,
      | "billPdfToken"
      | "billPdfUrl"
      | "billPhone"
      | "smsDeliveryStatus"
      | "smsProvider"
      | "smsDetail"
      | "whatsappDeliveryStatus"
      | "whatsappProvider"
      | "whatsappDetail"
      | "billDeliveryMode"
      | "billSentAt"
      | "whatsappShareUrl"
      | "smsShareUrl"
    >
  ) => void;

  // Listings CRUD
  createListing: (
    listing: Omit<
      MangoListing,
      "id" | "rating" | "reviewCount" | "createdAt" | "isDemo" | "status"
    >
  ) => MangoListing;
  updateListing: (listingId: string, patch: Partial<MangoListing>) => void;
  setListingStatus: (listingId: string, status: ListingStatus) => void;
  deleteListing: (listingId: string) => void;

  // Reviews
  addReview: (input: { listingId: string; rating: number; comment: string }) => void;

  // Bids / RFQs
  submitBid: (input: {
    listingId: string;
    quantityKg: number;
    offeredPricePerKg: number;
    note: string;
  }) => void;
  respondToBid: (bidId: string, status: BidStatus, counterPricePerKg?: number) => void;

  // Price alerts
  addPriceAlert: (input: Omit<PriceAlert, "id" | "active" | "createdAt">) => void;
  togglePriceAlert: (id: string) => void;
  deletePriceAlert: (id: string) => void;

  // Disputes
  raiseDispute: (input: { orderId: string; reason: string; description: string }) => void;
  resolveDispute: (disputeId: string, resolution: string) => void;

  // Seller KYC moderation
  moderateSeller: (sellerId: string, status: SellerProfile["verificationStatus"]) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  clearNotifications: () => void;

  // Reset demo data
  resetDemoData: () => void;
}

const STORAGE_KEY = "mango-market-web-state-v1";

function getInitialState(): PersistedState {
  return {
    user: INITIAL_USER,
    sellers: INITIAL_SELLERS,
    listings: INITIAL_LISTINGS,
    reviews: INITIAL_REVIEWS,
    cart: [{ listingId: "lst-alphonso-01", quantityKg: 10 }],
    treatmentCart: [],
    wishlist: ["lst-kesar-02", "lst-himayat-08"],
    orders: INITIAL_ORDERS,
    bids: INITIAL_BIDS,
    priceAlerts: INITIAL_PRICE_ALERTS,
    disputes: INITIAL_DISPUTES,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [hydrated, setHydrated] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");
  const [backendMessage, setBackendMessage] = useState("Checking FastAPI backend…");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const refreshBackendStatus = useCallback(async () => {
    if (!getApiBaseUrl()) {
      setBackendStatus("offline");
      setBackendMessage("Local Demo Mode (NEXT_PUBLIC_API_URL unset)");
      return;
    }
    setBackendStatus("checking");
    try {
      const health = await mangoApi.health();
      if (health.database === "connected") {
        setBackendStatus("live_db");
        setBackendMessage("Live FastAPI + PostgreSQL connected");
        // Hydrate authenticated user profile if a valid JWT token exists
        if (getStoredAccessToken()) {
          try {
            const me = await mangoApi.me();
            const primaryRole = (me.roles[0] ?? "buyer") as UserRole;
            setState((prev) => ({
              ...prev,
              user: {
                ...prev.user,
                id: me.id,
                fullName: me.full_name,
                email: me.email ?? prev.user.email,
                phone: me.phone,
                role: ["buyer", "farmer", "seller", "admin"].includes(primaryRole)
                  ? primaryRole
                  : prev.user.role,
              },
            }));
          } catch {
            // Token expired or invalid — ignore silently
          }
        }
      } else {
        setBackendStatus("api_no_db");
        setBackendMessage("FastAPI online · PostgreSQL unreachable (using local demo persistence)");
      }
    } catch {
      setBackendStatus("offline");
      setBackendMessage("FastAPI unreachable · Using local demo persistence");
    }
  }, []);

  useEffect(() => {
    refreshBackendStatus();
  }, [refreshBackendStatus]);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          treatmentCart: Array.isArray(parsed.treatmentCart) ? parsed.treatmentCart : [],
          user: { ...prev.user, ...(parsed.user ?? {}) },
        }));
      }
    } catch {
      // Corrupt storage — fall back to clean initial demo state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota or privacy mode — ignore silently
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = generateId("toast");
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const makeAudit = (
    currentUser: UserProfile,
    action: string,
    entity: string,
    detail: string
  ): AuditLog => ({
    id: generateId("aud"),
    actor: currentUser.fullName,
    role: currentUser.role,
    action,
    entity,
    detail,
    timestamp: new Date().toISOString(),
  });

  const makeNotification = (
    title: string,
    message: string,
    category: NotificationCategory,
    href?: string
  ): AppNotification => ({
    id: generateId("ntf"),
    title,
    message,
    category,
    read: false,
    href,
    createdAt: new Date().toISOString(),
  });

  const setRole = useCallback(
    (role: UserRole) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, role },
        auditLogs: [
          makeAudit(prev.user, "ROLE_SWITCHED", role, `Switched demo view to ${role} role.`),
          ...prev.auditLogs,
        ],
      }));
      pushToast({
        title: `Switched to ${role.charAt(0).toUpperCase() + role.slice(1)} view`,
        description: "Demo mode lets you explore every role workspace.",
        variant: "info",
      });
    },
    [pushToast]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextName = patch.fullName ?? prev.user.fullName;
        const initials = nextName
          .trim()
          .split(/\s+/)
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("")
          .slice(0, 2);
        const nextUser: UserProfile = {
          ...prev.user,
          ...patch,
          avatarInitials: initials || prev.user.avatarInitials,
        };
        return {
          ...prev,
          user: nextUser,
          auditLogs: [
            makeAudit(nextUser, "PROFILE_UPDATED", nextUser.fullName, "Updated account profile or preferences."),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({ title: "Profile saved", description: "Your settings have been updated.", variant: "success" });
    },
    [pushToast]
  );

  const addToCart = useCallback(
    (listingId: string, quantityKg?: number): boolean => {
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) {
        pushToast({ title: "Listing not found", variant: "error" });
        return false;
      }
      if (listing.availableQuantityKg <= 0 || listing.status !== "active") {
        pushToast({ title: "Currently unavailable", description: "This lot is out of stock or paused.", variant: "warning" });
        return false;
      }
      const addQty = Math.max(listing.minOrderKg, quantityKg ?? listing.minOrderKg);
      let finalQty = addQty;
      setState((prev) => {
        const existing = prev.cart.find((c) => c.listingId === listingId);
        const requested = (existing?.quantityKg ?? 0) + addQty;
        finalQty = Math.min(requested, listing.availableQuantityKg);
        const nextCart = existing
          ? prev.cart.map((c) => (c.listingId === listingId ? { ...c, quantityKg: finalQty } : c))
          : [...prev.cart, { listingId, quantityKg: finalQty }];
        return { ...prev, cart: nextCart };
      });
      pushToast({
        title: "Added to cart",
        description: `${listing.variety} · ${finalQty} kg in cart`,
        variant: "success",
      });
      return true;
    },
    [state.listings, pushToast]
  );

  const updateCartQty = useCallback(
    (listingId: string, quantityKg: number) => {
      setState((prev) => {
        const listing = prev.listings.find((l) => l.id === listingId);
        if (!listing) return prev;
        if (quantityKg <= 0) {
          return { ...prev, cart: prev.cart.filter((c) => c.listingId !== listingId) };
        }
        const clamped = Math.min(Math.max(quantityKg, listing.minOrderKg), listing.availableQuantityKg);
        return {
          ...prev,
          cart: prev.cart.map((c) => (c.listingId === listingId ? { ...c, quantityKg: clamped } : c)),
        };
      });
    },
    []
  );

  const removeFromCart = useCallback(
    (listingId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((c) => c.listingId !== listingId),
      }));
      pushToast({ title: "Removed from cart", variant: "info" });
    },
    [pushToast]
  );

  const addTreatmentToCart = useCallback(
    (productId: string, quantity = 1): boolean => {
      const product = TREATMENT_LIQUIDS.find((p) => p.id === productId);
      if (!product) {
        pushToast({ title: "Treatment liquid not found", variant: "error" });
        return false;
      }
      const addQty = Math.max(product.minOrderUnits, Math.round(quantity));
      let finalQty = addQty;
      setState((prev) => {
        const existing = prev.treatmentCart.find((c) => c.productId === productId);
        finalQty = Math.min((existing?.quantity ?? 0) + addQty, product.availableUnits);
        const nextTreatmentCart = existing
          ? prev.treatmentCart.map((c) =>
              c.productId === productId ? { ...c, quantity: finalQty } : c
            )
          : [...prev.treatmentCart, { productId, quantity: finalQty }];
        return { ...prev, treatmentCart: nextTreatmentCart };
      });
      pushToast({
        title: "Added treatment liquid to cart",
        description: `${product.name} · ${finalQty} ${product.unitLabel}(s)`,
        variant: "success",
      });
      return true;
    },
    [pushToast]
  );

  const updateTreatmentCartQty = useCallback((productId: string, quantity: number) => {
    setState((prev) => {
      const product = TREATMENT_LIQUIDS.find((p) => p.id === productId);
      if (!product) return prev;
      if (quantity <= 0) {
        return {
          ...prev,
          treatmentCart: prev.treatmentCart.filter((c) => c.productId !== productId),
        };
      }
      const clamped = Math.min(Math.max(quantity, product.minOrderUnits), product.availableUnits);
      return {
        ...prev,
        treatmentCart: prev.treatmentCart.map((c) =>
          c.productId === productId ? { ...c, quantity: clamped } : c
        ),
      };
    });
  }, []);

  const removeTreatmentFromCart = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        treatmentCart: prev.treatmentCart.filter((c) => c.productId !== productId),
      }));
      pushToast({ title: "Removed treatment liquid from cart", variant: "info" });
    },
    [pushToast]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [], treatmentCart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (listingId: string) => {
      const listing = state.listings.find((l) => l.id === listingId);
      const exists = state.wishlist.includes(listingId);
      setState((prev) => ({
        ...prev,
        wishlist: exists
          ? prev.wishlist.filter((id) => id !== listingId)
          : [listingId, ...prev.wishlist],
      }));
      pushToast({
        title: exists ? "Removed from wishlist" : "Saved to wishlist",
        description: listing?.title,
        variant: exists ? "info" : "success",
      });
    },
    [state.listings, state.wishlist, pushToast]
  );

  const placeOrdersFromCart = useCallback(
    (input: {
      shippingAddress: string;
      paymentMethod: Order["paymentMethod"];
      promoCode?: string;
      paymentStatus?: Order["paymentStatus"];
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      paymentMode?: Order["paymentMode"];
      paymentPlan?: Order["paymentPlan"];
      gstin?: string;
      bankReference?: string;
      escrowStatus?: Order["escrowStatus"];
    }) => {
      if (state.cart.length === 0 && state.treatmentCart.length === 0) {
        return { ok: false, error: "Your cart is empty." };
      }

      // Validate mango stock first
      for (const item of state.cart) {
        const listing = state.listings.find((l) => l.id === item.listingId);
        if (!listing || listing.status !== "active") {
          return { ok: false, error: "One or more items are no longer available." };
        }
        if (item.quantityKg > listing.availableQuantityKg) {
          return {
            ok: false,
            error: `Only ${listing.availableQuantityKg} kg left for "${listing.title}".`,
          };
        }
      }

      // Validate treatment liquid stock
      for (const item of state.treatmentCart) {
        const product = TREATMENT_LIQUIDS.find((p) => p.id === item.productId);
        if (!product || item.quantity > product.availableUnits) {
          return {
            ok: false,
            error: "One or more treatment liquids are out of stock.",
          };
        }
      }

      // Group cart items by seller (multi-seller fulfilment groups)
      const grouped = new Map<string, { listing: MangoListing; qty: number }[]>();
      for (const item of state.cart) {
        const listing = state.listings.find((l) => l.id === item.listingId)!;
        const arr = grouped.get(listing.sellerId) ?? [];
        arr.push({ listing, qty: item.quantityKg });
        grouped.set(listing.sellerId, arr);
      }

      const promoValid = input.promoCode?.trim().toUpperCase() === "MANGO10";
      const createdOrders: Order[] = [];
      const stockDeductions = new Map<string, number>();

      let groupIdx = 0;
      grouped.forEach((groupItems, sellerId) => {
        groupIdx += 1;
        const seller = state.sellers.find((s) => s.id === sellerId);
        const items = groupItems.map(({ listing, qty }) => {
          stockDeductions.set(listing.id, (stockDeductions.get(listing.id) ?? 0) + qty);
          return {
            listingId: listing.id,
            title: listing.title,
            variety: listing.variety,
            image: listing.images[0] ?? "/images/alphonso.jpg",
            grade: listing.grade,
            quantityKg: qty,
            unitPrice: listing.pricePerKg,
            lineTotal: listing.pricePerKg * qty,
          };
        });
        const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
        const shippingFee = subtotal >= 10000 ? 0 : 350;
        const discount = promoValid ? Math.round(subtotal * 0.1) : 0;
        const totalAmount = Math.max(0, subtotal + shippingFee - discount);
        const now = new Date().toISOString();
        const estDate = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);
        const orderNumber = `MM-2026-${Math.floor(1100 + Math.random() * 8800)}-${groupIdx}`;
        const isAdvance = input.paymentPlan === "advance_20";
        const amountPaidNow =
          input.paymentMethod === "Cash on Pickup (Demo)"
            ? 0
            : isAdvance
            ? Math.max(1, Math.round(totalAmount * 0.2))
            : totalAmount;
        const balanceDue = Math.max(0, totalAmount - amountPaidNow);
        const computedPayStatus: Order["paymentStatus"] =
          input.paymentStatus ??
          (input.paymentMethod === "Cash on Pickup (Demo)"
            ? "pending"
            : isAdvance
            ? "partial_advance"
            : input.razorpayPaymentId
            ? "escrow_held"
            : "paid_demo");

        createdOrders.push({
          id: generateId("ord"),
          orderNumber,
          buyerName: state.user.fullName,
          buyerEmail: state.user.email,
          sellerId,
          sellerName: seller?.farmOrBusiness ?? "Verified Seller",
          items,
          subtotal,
          shippingFee,
          discount,
          totalAmount,
          status: "pending",
          paymentMethod: input.paymentMethod,
          paymentStatus: computedPayStatus,
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
          paymentMode: input.paymentMode,
          paymentPlan: input.paymentPlan ?? "full",
          amountPaidNow,
          balanceDue,
          gstin: input.gstin,
          bankReference: input.bankReference,
          escrowStatus: input.escrowStatus ?? (computedPayStatus === "escrow_held" ? "held" : undefined),
          shippingAddress: input.shippingAddress,
          carrierName: "To be assigned",
          trackingNote: input.razorpayPaymentId
            ? `Razorpay payment verified (${input.razorpayPaymentId}). Funds held safely until delivery.`
            : "Order created — awaiting packhouse dispatch.",
          estimatedDelivery: estDate,
          createdAt: now,
          events: [
            {
              id: generateId("ev"),
              status: "pending",
              title: input.razorpayPaymentId ? "Order placed & payment verified" : "Order placed",
              location: `${state.user.district}, ${state.user.state}`,
              note: input.razorpayPaymentId
                ? `Paid via ${input.paymentMethod}${
                    isAdvance ? ` (20% advance: ₹${amountPaidNow})` : ""
                  }. Ref: ${input.razorpayPaymentId}.`
                : `Payment method: ${input.paymentMethod}${
                    input.bankReference ? ` · Ref: ${input.bankReference}` : ""
                  }.`,
              timestamp: now,
            },
          ],
        });
      });

      // Group treatment liquids by supplier for clean fulfilment orders
      if (state.treatmentCart.length > 0) {
        const trtGrouped = new Map<string, { product: TreatmentLiquidProduct; qty: number }[]>();
        for (const item of state.treatmentCart) {
          const product = TREATMENT_LIQUIDS.find((p) => p.id === item.productId)!;
          const arr = trtGrouped.get(product.sellerName) ?? [];
          arr.push({ product, qty: item.quantity });
          trtGrouped.set(product.sellerName, arr);
        }

        trtGrouped.forEach((groupItems, sellerName) => {
          groupIdx += 1;
          const items = groupItems.map(({ product, qty }) => ({
            listingId: product.id,
            title: `${product.name} (${product.packSizeLabel})`,
            variety: "Crop Care Liquid",
            image: product.image,
            grade: "Grade A" as const,
            quantityKg: qty,
            unitPrice: product.pricePerUnit,
            lineTotal: product.pricePerUnit * qty,
            unitLabel: product.unitLabel,
          }));
          const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
          const shippingFee = subtotal >= 2500 ? 0 : 120;
          const discount = promoValid ? Math.round(subtotal * 0.1) : 0;
          const totalAmount = Math.max(0, subtotal + shippingFee - discount);
          const now = new Date().toISOString();
          const estDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
          const orderNumber = `MM-CC-${Math.floor(1100 + Math.random() * 8800)}-${groupIdx}`;
          const isAdvance = input.paymentPlan === "advance_20";
          const amountPaidNow =
            input.paymentMethod === "Cash on Pickup (Demo)"
              ? 0
              : isAdvance
              ? Math.max(1, Math.round(totalAmount * 0.2))
              : totalAmount;
          const balanceDue = Math.max(0, totalAmount - amountPaidNow);
          const computedPayStatus: Order["paymentStatus"] =
            input.paymentStatus ??
            (input.paymentMethod === "Cash on Pickup (Demo)"
              ? "pending"
              : isAdvance
              ? "partial_advance"
              : input.razorpayPaymentId
              ? "escrow_held"
              : "paid_demo");

          createdOrders.push({
            id: generateId("ord"),
            orderNumber,
            buyerName: state.user.fullName,
            buyerEmail: state.user.email,
            sellerId: `agri-${sellerName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            sellerName,
            items,
            subtotal,
            shippingFee,
            discount,
            totalAmount,
            status: "pending",
            paymentMethod: input.paymentMethod,
            paymentStatus: computedPayStatus,
            razorpayOrderId: input.razorpayOrderId,
            razorpayPaymentId: input.razorpayPaymentId,
            paymentMode: input.paymentMode,
            paymentPlan: input.paymentPlan ?? "full",
            amountPaidNow,
            balanceDue,
            gstin: input.gstin,
            bankReference: input.bankReference,
            escrowStatus: input.escrowStatus ?? (computedPayStatus === "escrow_held" ? "held" : undefined),
            shippingAddress: input.shippingAddress,
            carrierName: "Agri-Parcel Courier",
            trackingNote: "Crop care liquid order created — follow bottle label & PHI safety guidance.",
            estimatedDelivery: estDate,
            createdAt: now,
            events: [
              {
                id: generateId("ev"),
                status: "pending",
                title: input.razorpayPaymentId
                  ? "Crop care order placed & paid"
                  : "Crop care order placed",
                location: `${state.user.district}, ${state.user.state}`,
                note: input.razorpayPaymentId
                  ? `Paid via ${input.paymentMethod}. Ref: ${input.razorpayPaymentId}.`
                  : `Payment method: ${input.paymentMethod}${
                      input.bankReference ? ` · Ref: ${input.bankReference}` : ""
                    }.`,
                timestamp: now,
              },
            ],
          });
        });
      }

      setState((prev) => ({
        ...prev,
        cart: [],
        treatmentCart: [],
        listings: prev.listings.map((l) => {
          const deduct = stockDeductions.get(l.id);
          if (!deduct) return l;
          const nextAvail = Math.max(0, l.availableQuantityKg - deduct);
          return {
            ...l,
            availableQuantityKg: nextAvail,
            status: nextAvail === 0 ? "sold_out" : l.status,
          };
        }),
        orders: [...createdOrders, ...prev.orders],
        notifications: [
          ...createdOrders.map((o) =>
            makeNotification(
              `Order ${o.orderNumber} placed`,
              `${o.items.length} lot(s) from ${o.sellerName} — awaiting confirmation.`,
              "order",
              `/orders/${o.id}`
            )
          ),
          ...prev.notifications,
        ],
        auditLogs: [
          ...createdOrders.map((o) =>
            makeAudit(
              prev.user,
              "ORDER_CREATED",
              o.orderNumber,
              `Reserved stock and created demo order totalling ₹${o.totalAmount.toLocaleString("en-IN")}.`
            )
          ),
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        title: `${createdOrders.length} order${createdOrders.length > 1 ? "s" : ""} placed!`,
        description: "Demo stock reserved and tracking timeline initialized.",
        variant: "success",
      });

      return { ok: true, orderIds: createdOrders.map((o) => o.id), createdOrders };
    },
    [state.cart, state.treatmentCart, state.listings, state.sellers, state.user, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string, location?: string) => {
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        const labelMap: Record<OrderStatus, string> = {
          pending: "Order pending",
          confirmed: "Order confirmed by seller",
          packed: "Packed & quality checked",
          dispatched: "Dispatched from packhouse",
          in_transit: "In transit",
          delivered: "Delivered",
          cancelled: "Order cancelled",
        };
        const event = {
          id: generateId("ev"),
          status,
          title: labelMap[status],
          location: location ?? order.sellerName,
          note: note ?? `Status updated to ${status.replace("_", " ")} (demo action).`,
          timestamp: new Date().toISOString(),
        };
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  ...(status === "delivered" && o.escrowStatus === "held"
                    ? { escrowStatus: "released", paymentStatus: "paid" as const }
                    : {}),
                  events: [...o.events, event],
                }
              : o
          ),
          notifications: [
            makeNotification(
              `${order.orderNumber}: ${labelMap[status]}`,
              event.note,
              "order",
              `/orders/${order.id}`
            ),
            ...prev.notifications,
          ],
          auditLogs: [
            makeAudit(prev.user, "ORDER_STATUS_UPDATED", order.orderNumber, `Updated to ${status}.`),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({ title: `Order marked as ${status.replace("_", " ")}`, variant: "success" });
    },
    [pushToast]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order || order.status !== "pending") return prev;
        // Restore reserved stock
        const restore = new Map<string, number>();
        order.items.forEach((i) => restore.set(i.listingId, (restore.get(i.listingId) ?? 0) + i.quantityKg));
        return {
          ...prev,
          listings: prev.listings.map((l) => {
            const add = restore.get(l.id);
            if (!add) return l;
            return {
              ...l,
              availableQuantityKg: Math.min(l.quantityKg, l.availableQuantityKg + add),
              status: l.status === "sold_out" ? "active" : l.status,
            };
          }),
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: "cancelled",
                  paymentStatus:
                    o.paymentStatus === "paid_demo" ||
                    o.paymentStatus === "paid" ||
                    o.paymentStatus === "escrow_held" ||
                    o.paymentStatus === "partial_advance"
                      ? "refund_initiated"
                      : "pending",
                  escrowStatus: o.escrowStatus === "held" ? "refunded" : o.escrowStatus,
                  events: [
                    ...o.events,
                    {
                      id: generateId("ev"),
                      status: "cancelled",
                      title: "Order cancelled",
                      location: "System",
                      note: "Cancelled by user; reserved stock restored and refund initiated if prepaid.",
                      timestamp: new Date().toISOString(),
                    },
                  ],
                }
              : o
          ),
          auditLogs: [
            makeAudit(prev.user, "ORDER_CANCELLED", order.orderNumber, "Cancelled pending order and restored stock."),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({ title: "Order cancelled", description: "Reserved stock has been restored.", variant: "info" });
    },
    [pushToast]
  );

  const recordOrderRefund = useCallback(
    (orderId: string, refundId: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentStatus: "refunded",
                escrowStatus: "refunded",
                razorpayRefundId: refundId,
                events: [
                  ...o.events,
                  {
                    id: generateId("ev"),
                    status: o.status,
                    title: "Razorpay refund processed",
                    location: "Payment Gateway",
                    note: `Refund ID: ${refundId}. Expected credit in 5–7 business days.`,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : o
        ),
      }));
      pushToast({
        title: `Refund initiated (${refundId})`,
        description: "Expected credit back to original payment method in 5–7 business days.",
        variant: "success",
      });
    },
    [pushToast]
  );

  const recordBillDelivery = useCallback(
    (
      orderId: string,
      patch: Pick<
        Order,
        | "billPdfToken"
        | "billPdfUrl"
        | "billPhone"
        | "smsDeliveryStatus"
        | "smsProvider"
        | "smsDetail"
        | "whatsappDeliveryStatus"
        | "whatsappProvider"
        | "whatsappDetail"
        | "billDeliveryMode"
        | "billSentAt"
        | "whatsappShareUrl"
        | "smsShareUrl"
      >
    ) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...patch } : o)),
      }));
    },
    []
  );

  const createListing = useCallback(
    (
      input: Omit<MangoListing, "id" | "rating" | "reviewCount" | "createdAt" | "isDemo" | "status">
    ): MangoListing => {
      const created: MangoListing = {
        ...input,
        id: generateId("lst"),
        rating: 0,
        reviewCount: 0,
        status: "active",
        createdAt: new Date().toISOString(),
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        listings: [created, ...prev.listings],
        notifications: [
          makeNotification(
            "New listing published",
            `${created.title} is now live in the marketplace.`,
            "system",
            `/listings/${created.id}`
          ),
          ...prev.notifications,
        ],
        auditLogs: [
          makeAudit(prev.user, "LISTING_CREATED", created.title, `Added ${created.quantityKg} kg at ₹${created.pricePerKg}/kg.`),
          ...prev.auditLogs,
        ],
      }));
      pushToast({ title: "Listing published!", description: "Now visible in the marketplace.", variant: "success" });
      return created;
    },
    [pushToast]
  );

  const updateListing = useCallback(
    (listingId: string, patch: Partial<MangoListing>) => {
      setState((prev) => ({
        ...prev,
        listings: prev.listings.map((l) => (l.id === listingId ? { ...l, ...patch } : l)),
      }));
      pushToast({ title: "Listing updated", variant: "success" });
    },
    [pushToast]
  );

  const setListingStatus = useCallback(
    (listingId: string, status: ListingStatus) => {
      setState((prev) => {
        const listing = prev.listings.find((l) => l.id === listingId);
        return {
          ...prev,
          listings: prev.listings.map((l) => (l.id === listingId ? { ...l, status } : l)),
          auditLogs: listing
            ? [
                makeAudit(prev.user, "LISTING_STATUS_CHANGED", listing.title, `Listing status changed to ${status}.`),
                ...prev.auditLogs,
              ]
            : prev.auditLogs,
        };
      });
      pushToast({ title: `Listing marked ${status}`, variant: "info" });
    },
    [pushToast]
  );

  const deleteListing = useCallback(
    (listingId: string) => {
      setState((prev) => {
        const listing = prev.listings.find((l) => l.id === listingId);
        return {
          ...prev,
          listings: prev.listings.filter((l) => l.id !== listingId),
          cart: prev.cart.filter((c) => c.listingId !== listingId),
          wishlist: prev.wishlist.filter((id) => id !== listingId),
          auditLogs: listing
            ? [
                makeAudit(prev.user, "LISTING_DELETED", listing.title, "Listing removed from catalogue."),
                ...prev.auditLogs,
              ]
            : prev.auditLogs,
        };
      });
      pushToast({ title: "Listing removed", variant: "info" });
    },
    [pushToast]
  );

  const addReview = useCallback(
    (input: { listingId: string; rating: number; comment: string }) => {
      setState((prev) => {
        const listing = prev.listings.find((l) => l.id === input.listingId);
        if (!listing) return prev;
        const review: Review = {
          id: generateId("rev"),
          listingId: input.listingId,
          sellerId: listing.sellerId,
          reviewerName: prev.user.fullName,
          reviewerRole: prev.user.role.charAt(0).toUpperCase() + prev.user.role.slice(1),
          rating: input.rating,
          comment: input.comment.trim(),
          verifiedPurchase: prev.orders.some((o) =>
            o.items.some((i) => i.listingId === input.listingId)
          ),
          createdAt: new Date().toISOString(),
        };
        const newCount = listing.reviewCount + 1;
        const newAvg =
          Math.round(((listing.rating * listing.reviewCount + input.rating) / newCount) * 10) / 10;
        return {
          ...prev,
          reviews: [review, ...prev.reviews],
          listings: prev.listings.map((l) =>
            l.id === listing.id ? { ...l, rating: newAvg, reviewCount: newCount } : l
          ),
        };
      });
      pushToast({ title: "Review posted", description: "Thanks for sharing your feedback.", variant: "success" });
    },
    [pushToast]
  );

  const submitBid = useCallback(
    (input: { listingId: string; quantityKg: number; offeredPricePerKg: number; note: string }) => {
      setState((prev) => {
        const listing = prev.listings.find((l) => l.id === input.listingId);
        if (!listing) return prev;
        const seller = prev.sellers.find((s) => s.id === listing.sellerId);
        const bid: BidRequest = {
          id: generateId("bid"),
          listingId: listing.id,
          listingTitle: listing.title,
          variety: listing.variety,
          sellerId: listing.sellerId,
          sellerName: seller?.farmOrBusiness ?? "Seller",
          buyerName: prev.user.fullName,
          quantityKg: input.quantityKg,
          askingPricePerKg: listing.pricePerKg,
          offeredPricePerKg: input.offeredPricePerKg,
          note: input.note.trim(),
          status: "pending",
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 3 * 86400000).toISOString(),
        };
        return {
          ...prev,
          bids: [bid, ...prev.bids],
          notifications: [
            makeNotification(
              `Bid submitted on ${listing.variety}`,
              `${input.quantityKg} kg offered at ₹${input.offeredPricePerKg}/kg to ${bid.sellerName}.`,
              "bid",
              "/dashboard/buyer"
            ),
            ...prev.notifications,
          ],
          auditLogs: [
            makeAudit(
              prev.user,
              "BID_SUBMITTED",
              listing.title,
              `Offered ₹${input.offeredPricePerKg}/kg for ${input.quantityKg} kg.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({
        title: "Bid / quote request sent",
        description: "Track seller responses in Buyer or Seller dashboard.",
        variant: "success",
      });
    },
    [pushToast]
  );

  const respondToBid = useCallback(
    (bidId: string, status: BidStatus, counterPricePerKg?: number) => {
      setState((prev) => {
        const bid = prev.bids.find((b) => b.id === bidId);
        if (!bid) return prev;
        return {
          ...prev,
          bids: prev.bids.map((b) =>
            b.id === bidId
              ? {
                  ...b,
                  status,
                  counterPricePerKg: counterPricePerKg ?? b.counterPricePerKg,
                }
              : b
          ),
          notifications: [
            makeNotification(
              `Bid ${status}: ${bid.variety}`,
              counterPricePerKg
                ? `Counter-offer of ₹${counterPricePerKg}/kg submitted.`
                : `Bid for ${bid.quantityKg} kg marked as ${status}.`,
              "bid",
              "/dashboard/buyer"
            ),
            ...prev.notifications,
          ],
          auditLogs: [
            makeAudit(
              prev.user,
              "BID_UPDATED",
              bid.listingTitle,
              `Bid marked ${status}${counterPricePerKg ? ` at ₹${counterPricePerKg}/kg` : ""}.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({ title: `Bid ${status}`, variant: status === "rejected" ? "info" : "success" });
    },
    [pushToast]
  );

  const addPriceAlert = useCallback(
    (input: Omit<PriceAlert, "id" | "active" | "createdAt">) => {
      const alert: PriceAlert = {
        ...input,
        id: generateId("pa"),
        active: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        priceAlerts: [alert, ...prev.priceAlerts],
        notifications: [
          makeNotification(
            `Price alert saved (${alert.variety})`,
            `Watching ${alert.state} for ${alert.direction} ₹${alert.targetPricePerKg}/kg (demo feed).`,
            "price_alert",
            "/market-prices"
          ),
          ...prev.notifications,
        ],
      }));
      pushToast({ title: "Price alert created", variant: "success" });
    },
    [pushToast]
  );

  const togglePriceAlert = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      priceAlerts: prev.priceAlerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }));
  }, []);

  const deletePriceAlert = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        priceAlerts: prev.priceAlerts.filter((a) => a.id !== id),
      }));
      pushToast({ title: "Price alert deleted", variant: "info" });
    },
    [pushToast]
  );

  const raiseDispute = useCallback(
    (input: { orderId: string; reason: string; description: string }) => {
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === input.orderId);
        if (!order) return prev;
        const dispute: Dispute = {
          id: generateId("dsp"),
          orderId: order.id,
          orderNumber: order.orderNumber,
          raisedBy: prev.user.fullName,
          reason: input.reason,
          description: input.description.trim(),
          status: "open",
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          disputes: [dispute, ...prev.disputes],
          notifications: [
            makeNotification(
              `Dispute opened for ${order.orderNumber}`,
              input.reason,
              "order",
              "/dashboard/admin"
            ),
            ...prev.notifications,
          ],
          auditLogs: [
            makeAudit(prev.user, "DISPUTE_OPENED", order.orderNumber, input.reason),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({ title: "Dispute submitted", description: "Added to admin review queue.", variant: "warning" });
    },
    [pushToast]
  );

  const resolveDispute = useCallback(
    (disputeId: string, resolution: string) => {
      setState((prev) => {
        const d = prev.disputes.find((x) => x.id === disputeId);
        return {
          ...prev,
          disputes: prev.disputes.map((x) =>
            x.id === disputeId ? { ...x, status: "resolved", resolution } : x
          ),
          auditLogs: d
            ? [makeAudit(prev.user, "DISPUTE_RESOLVED", d.orderNumber, resolution), ...prev.auditLogs]
            : prev.auditLogs,
        };
      });
      pushToast({ title: "Dispute resolved", variant: "success" });
    },
    [pushToast]
  );

  const moderateSeller = useCallback(
    (sellerId: string, verificationStatus: SellerProfile["verificationStatus"]) => {
      setState((prev) => {
        const seller = prev.sellers.find((s) => s.id === sellerId);
        return {
          ...prev,
          sellers: prev.sellers.map((s) =>
            s.id === sellerId
              ? { ...s, verificationStatus, verified: verificationStatus === "verified" }
              : s
          ),
          auditLogs: seller
            ? [
                makeAudit(
                  prev.user,
                  "SELLER_KYC_MODERATED",
                  seller.farmOrBusiness,
                  `Verification set to ${verificationStatus}.`
                ),
                ...prev.auditLogs,
              ]
            : prev.auditLogs,
        };
      });
      pushToast({
        title: `Seller ${verificationStatus}`,
        description: "Directory badge updated immediately.",
        variant: verificationStatus === "verified" ? "success" : "info",
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast({ title: "All notifications marked read", variant: "info" });
  }, [pushToast]);

  const deleteNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast({ title: "Demo data reset", description: "Restored default marketplace state.", variant: "info" });
  }, [pushToast]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      marketPrices: INITIAL_MARKET_PRICES,
      treatmentLiquids: TREATMENT_LIQUIDS,
      hydrated,
      backendStatus,
      backendMessage,
      refreshBackendStatus,
      toasts,
      cartCount: state.cart.length + state.treatmentCart.length,
      wishlistCount: state.wishlist.length,
      unreadNotifications: state.notifications.filter((n) => !n.read).length,
      dismissToast,
      pushToast,
      setRole,
      updateUserProfile,
      addToCart,
      updateCartQty,
      removeFromCart,
      addTreatmentToCart,
      updateTreatmentCartQty,
      removeTreatmentFromCart,
      clearCart,
      toggleWishlist,
      placeOrdersFromCart,
      updateOrderStatus,
      cancelOrder,
      recordOrderRefund,
      recordBillDelivery,
      createListing,
      updateListing,
      setListingStatus,
      deleteListing,
      addReview,
      submitBid,
      respondToBid,
      addPriceAlert,
      togglePriceAlert,
      deletePriceAlert,
      raiseDispute,
      resolveDispute,
      moderateSeller,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearNotifications,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      backendStatus,
      backendMessage,
      refreshBackendStatus,
      toasts,
      dismissToast,
      pushToast,
      setRole,
      updateUserProfile,
      addToCart,
      updateCartQty,
      removeFromCart,
      addTreatmentToCart,
      updateTreatmentCartQty,
      removeTreatmentFromCart,
      clearCart,
      toggleWishlist,
      placeOrdersFromCart,
      updateOrderStatus,
      cancelOrder,
      recordOrderRefund,
      recordBillDelivery,
      createListing,
      updateListing,
      setListingStatus,
      deleteListing,
      addReview,
      submitBid,
      respondToBid,
      addPriceAlert,
      togglePriceAlert,
      deletePriceAlert,
      raiseDispute,
      resolveDispute,
      moderateSeller,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearNotifications,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
