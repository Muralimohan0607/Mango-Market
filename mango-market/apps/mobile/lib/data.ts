export type MobileRole = "buyer" | "farmer" | "seller" | "wholesaler";

export interface MobileListing {
  id: string;
  title: string;
  variety: string;
  sellerName: string;
  state: string;
  district: string;
  grade: "Export A+" | "Grade A" | "Grade B" | "Processing";
  pricePerKg: number;
  availableKg: number;
  minOrderKg: number;
  brix: string;
  ripeness: string;
  packaging: string;
  isOrganic: boolean;
  giTagged: boolean;
  exportReady: boolean;
  rating: number;
  status: "active" | "paused" | "sold_out";
  localImageUri?: string;
  description: string;
}

export interface MobileOrder {
  id: string;
  orderNumber: string;
  sellerName: string;
  variety: string;
  quantityKg: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "packed" | "dispatched" | "in_transit" | "delivered" | "cancelled";
  paymentMethod: string;
  createdAt: string;
  events: { title: string; location: string; note: string; timestamp: string }[];
}

export interface MobileBid {
  id: string;
  listingId: string;
  listingTitle: string;
  quantityKg: number;
  offeredPricePerKg: number;
  counterPricePerKg?: number;
  status: "pending" | "countered" | "accepted" | "rejected" | "withdrawn";
  note: string;
}

export interface MobileConversation {
  id: string;
  peerName: string;
  peerRole: string;
  messages: { id: string; sender: "me" | "other"; body: string; timestamp: string }[];
}

export interface MobileNotification {
  id: string;
  title: string;
  message: string;
  category: "order" | "bid" | "price_alert" | "system";
  read: boolean;
  createdAt: string;
}

export interface MobileLocale {
  code: string;
  englishName: string;
  nativeName: string;
  dir: "ltr" | "rtl";
}

export const MOBILE_LOCALES: MobileLocale[] = [
  { code: "en", englishName: "English", nativeName: "English", dir: "ltr" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "kn", englishName: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "te", englishName: "Telugu", nativeName: "తెలుగు", dir: "ltr" },
  { code: "ta", englishName: "Tamil", nativeName: "தமிழ்", dir: "ltr" },
  { code: "ml", englishName: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "mr", englishName: "Marathi", nativeName: "मराठी", dir: "ltr" },
  { code: "bn", englishName: "Bengali", nativeName: "বাংলা", dir: "ltr" },
  { code: "gu", englishName: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr" },
  { code: "pa", englishName: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", englishName: "Odia", nativeName: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", englishName: "Assamese", nativeName: "অসমীয়া", dir: "ltr" },
  { code: "ur", englishName: "Urdu", nativeName: "اردو", dir: "rtl" },
  { code: "kok", englishName: "Konkani", nativeName: "कोंकणी", dir: "ltr" },
  { code: "mni", englishName: "Manipuri", nativeName: "ꯃꯩꯇꯩꯂꯣꯟ", dir: "ltr" },
  { code: "ne", englishName: "Nepali", nativeName: "नेपाली", dir: "ltr" },
  { code: "sa", englishName: "Sanskrit", nativeName: "संस्कृतम्", dir: "ltr" },
  { code: "sd", englishName: "Sindhi", nativeName: "سنڌي", dir: "rtl" },
  { code: "ks", englishName: "Kashmiri", nativeName: "کٲشُر", dir: "rtl" },
  { code: "mai", englishName: "Maithili", nativeName: "मैथिली", dir: "ltr" },
  { code: "doi", englishName: "Dogri", nativeName: "डोगरी", dir: "ltr" },
  { code: "brx", englishName: "Bodo", nativeName: "बर'/बड़ो", dir: "ltr" },
  { code: "sat", englishName: "Santali", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", dir: "ltr" },
];

export const INITIAL_LISTINGS: MobileListing[] = [
  {
    id: "lst-alphonso-01",
    title: "GI Ratnagiri Alphonso — Export A+",
    variety: "Alphonso",
    sellerName: "Konkan Crown Orchards",
    state: "Maharashtra",
    district: "Ratnagiri",
    grade: "Export A+",
    pricePerKg: 340,
    availableKg: 1450,
    minOrderKg: 10,
    brix: "19.4° Bx",
    ripeness: "Raw / Shipping Stage",
    packaging: "10 kg foam-netted export carton",
    isOrganic: false,
    giTagged: true,
    exportReady: true,
    rating: 4.9,
    status: "active",
    description: "Hand-picked coastal Ratnagiri Alphonso, carbide-free, naturally aromatic saffron pulp.",
  },
  {
    id: "lst-kesar-02",
    title: "Organic Gir Kesar — Natural Lot",
    variety: "Kesar",
    sellerName: "Gir Valley Natural Farms",
    state: "Gujarat",
    district: "Junagadh",
    grade: "Grade A",
    pricePerKg: 215,
    availableKg: 2680,
    minOrderKg: 15,
    brix: "18.8° Bx",
    ripeness: "Semi-Ripe",
    packaging: "5 kg & 10 kg kraft boxes",
    isOrganic: true,
    giTagged: true,
    exportReady: true,
    rating: 4.8,
    status: "active",
    description: "Organic-certified Gir Kesar with rich honeyed sweetness and strong shelf life.",
  },
  {
    id: "lst-banganapalli-03",
    title: "Nuzvid Banganapalli — Pre-Cooled",
    variety: "Banganapalli",
    sellerName: "Krishna Fresh Agro",
    state: "Andhra Pradesh",
    district: "Vijayawada",
    grade: "Grade A",
    pricePerKg: 118,
    availableKg: 8400,
    minOrderKg: 25,
    brix: "16.9° Bx",
    ripeness: "Raw / Shipping Stage",
    packaging: "20 kg stackable crates",
    isOrganic: false,
    giTagged: true,
    exportReady: true,
    rating: 4.7,
    status: "active",
    description: "Smooth golden Banganapalli pre-cooled for supermarkets, hotels, and distributors.",
  },
  {
    id: "lst-dashehari-05",
    title: "Malihabad Dashehari — Farm Box",
    variety: "Dashehari",
    sellerName: "Malihabad Heritage Groves",
    state: "Uttar Pradesh",
    district: "Lucknow",
    grade: "Grade A",
    pricePerKg: 145,
    availableKg: 3120,
    minOrderKg: 10,
    brix: "18.1° Bx",
    ripeness: "Semi-Ripe",
    packaging: "10 kg straw-lined boxes",
    isOrganic: true,
    giTagged: true,
    exportReady: false,
    rating: 4.8,
    status: "active",
    description: "Aromatic heritage Dashehari from 40-year-old Malihabad orchards.",
  },
  {
    id: "lst-totapuri-04",
    title: "Srinivaspur Totapuri — Bulk Lot",
    variety: "Totapuri",
    sellerName: "Kolar Gold Traders",
    state: "Karnataka",
    district: "Kolar",
    grade: "Processing",
    pricePerKg: 58,
    availableKg: 19200,
    minOrderKg: 100,
    brix: "14.2° Bx",
    ripeness: "Raw / Shipping Stage",
    packaging: "25 kg HDPE crates",
    isOrganic: false,
    giTagged: false,
    exportReady: false,
    rating: 4.5,
    status: "active",
    description: "Bulk processor-grade Totapuri ideal for pulp, juice, and pickles.",
  },
];

export const INITIAL_ORDERS: MobileOrder[] = [
  {
    id: "ord-1001",
    orderNumber: "MM-2026-1042",
    sellerName: "Konkan Crown Orchards",
    variety: "Alphonso",
    quantityKg: 20,
    totalAmount: 7120,
    status: "in_transit",
    paymentMethod: "UPI (Demo)",
    createdAt: "2026-12-17",
    events: [
      { title: "Order placed", location: "Bengaluru, KA", note: "Demo stock reserved", timestamp: "17 Dec, 09:15" },
      { title: "Confirmed by farmer", location: "Ratnagiri, MH", note: "Cold room #2 lot", timestamp: "17 Dec, 11:30" },
      { title: "Dispatched", location: "Ratnagiri, MH", note: "Reefer MH-08-TR-4421 (demo)", timestamp: "18 Dec, 14:20" },
      { title: "In transit", location: "Belagavi Hub, KA", note: "Temp 13.5°C (manual log)", timestamp: "19 Dec, 10:05" },
    ],
  },
  {
    id: "ord-1002",
    orderNumber: "MM-2026-1036",
    sellerName: "Krishna Fresh Agro",
    variety: "Banganapalli",
    quantityKg: 50,
    totalAmount: 6100,
    status: "delivered",
    paymentMethod: "Bank Transfer (Demo)",
    createdAt: "2026-12-11",
    events: [
      { title: "Order placed", location: "Bengaluru, KA", note: "Purchase order created", timestamp: "11 Dec, 08:00" },
      { title: "Delivered", location: "Yeshwanthpur, BLR", note: "Signed at receiving bay (demo)", timestamp: "15 Dec, 11:10" },
    ],
  },
];

export const INITIAL_BIDS: MobileBid[] = [
  {
    id: "bid-1",
    listingId: "lst-alphonso-01",
    listingTitle: "GI Ratnagiri Alphonso — Export A+",
    quantityKg: 250,
    offeredPricePerKg: 315,
    status: "pending",
    note: "Weekly recurring order.",
  },
  {
    id: "bid-2",
    listingId: "lst-banganapalli-03",
    listingTitle: "Nuzvid Banganapalli — Pre-Cooled",
    quantityKg: 500,
    offeredPricePerKg: 105,
    counterPricePerKg: 112,
    status: "countered",
    note: "Includes pre-cooling & netting.",
  },
];

export const INITIAL_CONVERSATIONS: MobileConversation[] = [
  {
    id: "conv-1",
    peerName: "Rajesh Desai · Konkan Orchards",
    peerRole: "Farmer",
    messages: [
      { id: "m1", sender: "me", body: "Hi Rajesh, is 250 kg Export A+ available for Friday?", timestamp: "09:10" },
      { id: "m2", sender: "other", body: "Yes! Ready in cold room #2 at 75% maturity.", timestamp: "09:24" },
    ],
  },
  {
    id: "conv-2",
    peerName: "Venkata Reddy · Krishna Fresh",
    peerRole: "Exporter",
    messages: [
      { id: "m3", sender: "other", body: "Countered your 500 kg Banganapalli bid at ₹112/kg.", timestamp: "Yesterday" },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: MobileNotification[] = [
  {
    id: "n1",
    title: "Order MM-2026-1042 crossed Belagavi",
    message: "Your 20 kg Alphonso shipment is in transit (manual demo event).",
    category: "order",
    read: false,
    createdAt: "2h ago",
  },
  {
    id: "n2",
    title: "Counter-offer on Banganapalli",
    message: "Seller countered your 500 kg bid at ₹112/kg.",
    category: "bid",
    read: false,
    createdAt: "Yesterday",
  },
  {
    id: "n3",
    title: "Demo Mandi Watch Update",
    message: "Ratnagiri Alphonso sample modal is ₹274/kg (below ₹280 target).",
    category: "price_alert",
    read: true,
    createdAt: "2d ago",
  },
];

const VARIETY_ALIASES: Record<string, string[]> = {
  alphonso: ["अल्फोन्सो", "हापुस", "ಅಲ್ಫೋನ್ಸೊ", "ఆల్ఫాన్సో", "அல்போன்சோ", "الفانسو"],
  kesar: ["केसर", "ಕೇಸರ್", "కేసర్", "કેસર", "کیسر"],
  banganapalli: ["बंगनपल्ली", "ಬಂಗನಪಲ್ಲಿ", "బంగినపల్లి", "பங்கனப்பள்ளி"],
  totapuri: ["तोतापुरी", "ತೋತಾಪುರಿ", "తోతాపురి", "கிளிமூக்கு"],
  dashehari: ["दशहरी", "दसेहरी", "দশহরী"],
};

export function matchesMobileSearch(query: string, listing: MobileListing): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = `${listing.title} ${listing.variety} ${listing.state} ${listing.district} ${listing.sellerName}`.toLowerCase();
  if (hay.includes(q)) return true;
  for (const [k, aliases] of Object.entries(VARIETY_ALIASES)) {
    if (aliases.some((a) => q.includes(a.toLowerCase())) && hay.includes(k)) return true;
  }
  return false;
}
