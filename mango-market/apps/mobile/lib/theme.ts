export const COLORS = {
  orchard950: "#0a1f16",
  orchard900: "#143527",
  orchard800: "#165034",
  orchard700: "#176b43",
  orchard600: "#15803d",
  orchard100: "#dcfce7",
  orchard50: "#f0fdf4",

  mango600: "#ca8a04",
  mango500: "#eab308",
  mango400: "#facc15",
  mango200: "#fef08a",
  mango100: "#fef9c3",
  mango50: "#fefce8",

  cream: "#fbfaf5",
  white: "#ffffff",
  border: "#e2ebe5",
  muted: "#5b7166",
  text: "#143527",
  danger: "#dc2626",
  dangerBg: "#fef2f2",
  info: "#0284c7",
  infoBg: "#f0f9ff",
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
};

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
