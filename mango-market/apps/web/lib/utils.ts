import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number, showDecimals = false): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: showDecimals ? 2 : 0,
    minimumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

export function formatKg(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(kg % 1000 === 0 ? 0 : 1)} t (${kg.toLocaleString("en-IN")} kg)`;
  }
  return `${kg.toLocaleString("en-IN")} kg`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function timeAgo(iso: string): string {
  const now = Date.now();
  const diffMs = now - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  pending: {
    label: "Pending",
    badgeClass: "bg-mango-100 text-mango-800 border-mango-300",
    stepIndex: 0,
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    stepIndex: 1,
  },
  packed: {
    label: "Packed",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    stepIndex: 2,
  },
  dispatched: {
    label: "Dispatched",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    stepIndex: 3,
  },
  in_transit: {
    label: "In Transit",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    stepIndex: 4,
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-orchard-100 text-orchard-800 border-orchard-300",
    stepIndex: 5,
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    stepIndex: -1,
  },
};

export const ORDER_FLOW_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "Placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "packed", label: "Packed" },
  { status: "dispatched", label: "Dispatched" },
  { status: "in_transit", label: "In Transit" },
  { status: "delivered", label: "Delivered" },
];

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
