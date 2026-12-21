import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { mobileApi, getMobileApiUrl } from "./api";
import {
  INITIAL_BIDS,
  INITIAL_CONVERSATIONS,
  INITIAL_LISTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  type MobileBid,
  type MobileConversation,
  type MobileListing,
  type MobileNotification,
  type MobileOrder,
  type MobileRole,
} from "./data";
import {
  getSavedLocale,
  loadCachedState,
  saveCachedState,
  saveLocale,
  saveTokens,
  clearTokens,
} from "./storage";
import { triggerLocalNotification } from "./push";

interface CartEntry {
  listingId: string;
  quantityKg: number;
}

interface MobileUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: MobileRole;
  authenticated: boolean;
}

interface StoreContextValue {
  user: MobileUser;
  locale: string;
  apiStatus: "online" | "offline" | "demo";
  apiBanner: string | null;
  listings: MobileListing[];
  cart: CartEntry[];
  orders: MobileOrder[];
  bids: MobileBid[];
  conversations: MobileConversation[];
  notifications: MobileNotification[];
  cartCount: number;
  unreadCount: number;

  setRole: (role: MobileRole) => void;
  setAppLocale: (code: string) => void;
  refreshHealthAndListings: () => Promise<void>;
  signInDemoOrApi: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerDemoOrApi: (payload: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
    role: MobileRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;

  addToCart: (listingId: string, qtyKg?: number) => void;
  updateCartQty: (listingId: string, qtyKg: number) => void;
  removeFromCart: (listingId: string) => void;
  placeOrder: (address: string, paymentMethod: string) => { ok: boolean; orderId?: string; error?: string };
  updateOrderStatus: (orderId: string, status: MobileOrder["status"]) => void;
  addListing: (listing: Omit<MobileListing, "id" | "rating" | "status">) => void;
  toggleListingPause: (listingId: string) => void;
  submitBid: (listingId: string, qtyKg: number, pricePerKg: number, note: string) => void;
  respondBid: (bidId: string, status: MobileBid["status"]) => void;
  sendMessage: (convId: string, body: string) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
}

const DEFAULT_USER: MobileUser = {
  id: "demo-user",
  fullName: "Aarav Sharma",
  email: "aarav@mangomarket.demo",
  phone: "+91 98765 43210",
  role: "buyer",
  authenticated: false,
};

const MobileStoreContext = createContext<StoreContextValue | null>(null);

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser>(DEFAULT_USER);
  const [locale, setLocaleState] = useState("en");
  const [apiStatus, setApiStatus] = useState<"online" | "offline" | "demo">("demo");
  const [apiBanner, setApiBanner] = useState<string | null>(null);
  const [listings, setListings] = useState<MobileListing[]>(INITIAL_LISTINGS);
  const [cart, setCart] = useState<CartEntry[]>([{ listingId: "lst-alphonso-01", quantityKg: 10 }]);
  const [orders, setOrders] = useState<MobileOrder[]>(INITIAL_ORDERS);
  const [bids, setBids] = useState<MobileBid[]>(INITIAL_BIDS);
  const [conversations, setConversations] = useState<MobileConversation[]>(INITIAL_CONVERSATIONS);
  const [notifications, setNotifications] = useState<MobileNotification[]>(INITIAL_NOTIFICATIONS);

  const refreshHealthAndListings = useCallback(async () => {
    if (!getMobileApiUrl()) {
      setApiStatus("demo");
      setApiBanner("Offline / Demo Mode — set EXPO_PUBLIC_API_URL to connect FastAPI.");
      return;
    }
    try {
      const health = await mobileApi.health();
      setApiStatus("online");
      setApiBanner(`FastAPI connected (DB: ${health.database})`);
    } catch {
      setApiStatus("offline");
      setApiBanner("Server unreachable — showing cached offline marketplace data.");
    }
  }, []);

  useEffect(() => {
    (async () => {
      const savedLang = await getSavedLocale();
      setLocaleState(savedLang);
      const cached = await loadCachedState<{
        cart: CartEntry[];
        orders: MobileOrder[];
        bids: MobileBid[];
        conversations: MobileConversation[];
        notifications: MobileNotification[];
      }>();
      if (cached) {
        if (cached.cart) setCart(cached.cart);
        if (cached.orders) setOrders(cached.orders);
        if (cached.bids) setBids(cached.bids);
        if (cached.conversations) setConversations(cached.conversations);
        if (cached.notifications) setNotifications(cached.notifications);
      }
      await refreshHealthAndListings();
    })();
  }, [refreshHealthAndListings]);

  useEffect(() => {
    saveCachedState({ cart, orders, bids, conversations, notifications });
  }, [cart, orders, bids, conversations, notifications]);

  const setRole = useCallback((role: MobileRole) => {
    setUser((u) => ({ ...u, role }));
  }, []);

  const setAppLocale = useCallback((code: string) => {
    setLocaleState(code);
    saveLocale(code);
    if (getMobileApiUrl()) {
      mobileApi.updateLanguage(code).catch(() => {});
    }
  }, []);

  const signInDemoOrApi = useCallback(async (email: string, password: string) => {
    if (!email.trim() || !password) return { ok: false, error: "Email and password required." };
    if (getMobileApiUrl()) {
      try {
        const res = await mobileApi.login(email.trim(), password);
        await saveTokens(res.access_token, res.refresh_token);
        const r = (res.user.roles[0] ?? "buyer") as MobileRole;
        setUser({
          id: res.user.id,
          fullName: res.user.full_name,
          email: res.user.email,
          phone: res.user.phone,
          role: ["buyer", "farmer", "seller", "wholesaler"].includes(r) ? r : "buyer",
          authenticated: true,
        });
        setApiStatus("online");
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Could not sign in.",
        };
      }
    }
    setUser((u) => ({ ...u, email: email.trim(), authenticated: true }));
    return { ok: true };
  }, []);

  const registerDemoOrApi = useCallback(
    async (payload: {
      fullName: string;
      phone: string;
      email: string;
      password: string;
      role: MobileRole;
    }) => {
      if (getMobileApiUrl()) {
        try {
          const res = await mobileApi.register({
            full_name: payload.fullName.trim(),
            phone: payload.phone.trim(),
            email: payload.email.trim(),
            password: payload.password,
            role: payload.role,
          });
          await saveTokens(res.access_token, res.refresh_token);
          setUser({
            id: res.user.id,
            fullName: res.user.full_name,
            email: res.user.email,
            phone: res.user.phone,
            role: payload.role,
            authenticated: true,
          });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err instanceof Error ? err.message : "Registration failed." };
        }
      }
      setUser({
        id: `local-${Date.now()}`,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        role: payload.role,
        authenticated: true,
      });
      return { ok: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    await mobileApi.logout().catch(() => clearTokens());
    setUser({ ...DEFAULT_USER, authenticated: false });
  }, []);

  const addToCart = useCallback(
    (listingId: string, qtyKg?: number) => {
      const l = listings.find((x) => x.id === listingId);
      if (!l) return;
      const add = qtyKg ?? l.minOrderKg;
      setCart((prev) => {
        const ex = prev.find((c) => c.listingId === listingId);
        if (ex) {
          return prev.map((c) =>
            c.listingId === listingId ? { ...c, quantityKg: Math.min(l.availableKg, c.quantityKg + add) } : c
          );
        }
        return [...prev, { listingId, quantityKg: Math.min(l.availableKg, add) }];
      });
    },
    [listings]
  );

  const updateCartQty = useCallback(
    (listingId: string, qtyKg: number) => {
      const l = listings.find((x) => x.id === listingId);
      if (!l) return;
      if (qtyKg <= 0) {
        setCart((prev) => prev.filter((c) => c.listingId !== listingId));
        return;
      }
      setCart((prev) =>
        prev.map((c) =>
          c.listingId === listingId
            ? { ...c, quantityKg: Math.min(l.availableKg, Math.max(l.minOrderKg, qtyKg)) }
            : c
        )
      );
    },
    [listings]
  );

  const removeFromCart = useCallback((listingId: string) => {
    setCart((prev) => prev.filter((c) => c.listingId !== listingId));
  }, []);

  const placeOrder = useCallback(
    (address: string, paymentMethod: string) => {
      if (cart.length === 0) return { ok: false, error: "Cart is empty." };
      const first = listings.find((l) => l.id === cart[0].listingId);
      if (!first) return { ok: false, error: "Listing not found." };
      const subtotal = cart.reduce((s, c) => {
        const item = listings.find((l) => l.id === c.listingId);
        return s + (item ? item.pricePerKg * c.quantityKg : 0);
      }, 0);
      const total = subtotal + (subtotal >= 10000 ? 0 : 350);
      const id = `ord-${Date.now()}`;
      const num = `MM-2026-${Math.floor(1100 + Math.random() * 8800)}`;
      const newOrder: MobileOrder = {
        id,
        orderNumber: num,
        sellerName: first.sellerName,
        variety: first.variety,
        quantityKg: cart.reduce((s, c) => s + c.quantityKg, 0),
        totalAmount: total,
        status: "pending",
        paymentMethod,
        createdAt: new Date().toISOString().slice(0, 10),
        events: [
          {
            title: "Order placed",
            location: address.slice(0, 32),
            note: `Payment mode: ${paymentMethod}`,
            timestamp: "Just now",
          },
        ],
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      const notif: MobileNotification = {
        id: `n-${Date.now()}`,
        title: `Order ${num} placed`,
        message: `${newOrder.quantityKg} kg reserved (demo checkout).`,
        category: "order",
        read: false,
        createdAt: "Just now",
      };
      setNotifications((prev) => [notif, ...prev]);
      triggerLocalNotification(notif.title, notif.message);
      return { ok: true, orderId: id };
    },
    [cart, listings]
  );

  const updateOrderStatus = useCallback((orderId: string, status: MobileOrder["status"]) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              events: [
                ...o.events,
                {
                  title: `Marked ${status.replace("_", " ")}`,
                  location: o.sellerName,
                  note: "Manual milestone update",
                  timestamp: "Just now",
                },
              ],
            }
          : o
      )
    );
  }, []);

  const addListing = useCallback((input: Omit<MobileListing, "id" | "rating" | "status">) => {
    setListings((prev) => [
      { ...input, id: `lst-${Date.now()}`, rating: 0, status: "active" },
      ...prev,
    ]);
  }, []);

  const toggleListingPause = useCallback((listingId: string) => {
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId ? { ...l, status: l.status === "active" ? "paused" : "active" } : l
      )
    );
  }, []);

  const submitBid = useCallback(
    (listingId: string, qtyKg: number, pricePerKg: number, note: string) => {
      const l = listings.find((x) => x.id === listingId);
      if (!l) return;
      setBids((prev) => [
        {
          id: `bid-${Date.now()}`,
          listingId,
          listingTitle: l.title,
          quantityKg: qtyKg,
          offeredPricePerKg: pricePerKg,
          status: "pending",
          note,
        },
        ...prev,
      ]);
      triggerLocalNotification("Bid sent", `${qtyKg} kg @ ₹${pricePerKg}/kg on ${l.variety}`);
    },
    [listings]
  );

  const respondBid = useCallback((bidId: string, status: MobileBid["status"]) => {
    setBids((prev) => prev.map((b) => (b.id === bidId ? { ...b, status } : b)));
  }, []);

  const sendMessage = useCallback((convId: string, body: string) => {
    if (!body.trim()) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              messages: [
                ...c.messages,
                { id: `m-${Date.now()}`, sender: "me", body: body.trim(), timestamp: "Now" },
              ],
            }
          : c
      )
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  return (
    <MobileStoreContext.Provider
      value={{
        user,
        locale,
        apiStatus,
        apiBanner,
        listings,
        cart,
        orders,
        bids,
        conversations,
        notifications,
        cartCount: cart.length,
        unreadCount: notifications.filter((n) => !n.read).length,
        setRole,
        setAppLocale,
        refreshHealthAndListings,
        signInDemoOrApi,
        registerDemoOrApi,
        signOut,
        addToCart,
        updateCartQty,
        removeFromCart,
        placeOrder,
        updateOrderStatus,
        addListing,
        toggleListingPause,
        submitBid,
        respondBid,
        sendMessage,
        markAllRead,
        markRead,
      }}
    >
      {children}
    </MobileStoreContext.Provider>
  );
}

export function useMobileStore() {
  const ctx = useContext(MobileStoreContext);
  if (!ctx) throw new Error("useMobileStore must be used inside MobileStoreProvider");
  return ctx;
}
