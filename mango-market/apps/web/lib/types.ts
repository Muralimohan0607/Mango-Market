export type UserRole = "buyer" | "farmer" | "seller" | "admin";

export type MangoGrade = "Export A+" | "Grade A" | "Grade B" | "Processing";

export type ListingStatus = "active" | "pending" | "paused" | "sold_out";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "dispatched"
  | "in_transit"
  | "delivered"
  | "cancelled";

export type BidStatus = "pending" | "accepted" | "rejected" | "countered" | "withdrawn";

export type DisputeStatus = "open" | "under_review" | "resolved";

export type NotificationCategory = "order" | "bid" | "price_alert" | "system";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  businessName: string;
  state: string;
  district: string;
  address: string;
  pincode: string;
  preferredLanguage: "en" | "hi" | "kn" | "te" | "mr";
  avatarInitials: string;
  notificationPrefs: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
    push: boolean;
  };
}

export interface SellerProfile {
  id: string;
  name: string;
  farmOrBusiness: string;
  type: "farmer" | "wholesaler" | "exporter";
  state: string;
  district: string;
  regionLabel: string;
  verified: boolean;
  verificationStatus: "verified" | "pending" | "rejected";
  sinceYear: number;
  rating: number;
  reviewCount: number;
  completedOrders: number;
  responseTime: string;
  bio: string;
  certifications: string[];
  specialties: string[];
  image: string;
  phoneMasked: string;
  acresOrCapacity: string;
}

export interface QualityInspection {
  brixLevel: string;
  avgWeightGrams: string;
  ripeness: "Raw / Shipping Stage" | "Semi-Ripe" | "Ready to Eat";
  defectsPct: number;
  inspectedBy: string;
  inspectedAt: string;
}

export interface MangoListing {
  id: string;
  sellerId: string;
  title: string;
  variety: string;
  description: string;
  state: string;
  district: string;
  grade: MangoGrade;
  pricePerKg: number;
  originalPricePerKg?: number;
  quantityKg: number;
  availableQuantityKg: number;
  minOrderKg: number;
  packaging: string;
  harvestDate: string;
  availableUntil: string;
  isOrganic: boolean;
  giTagged: boolean;
  exportReady: boolean;
  images: string[];
  rating: number;
  reviewCount: number;
  status: ListingStatus;
  createdAt: string;
  inspection: QualityInspection;
  isDemo: true;
}

export interface Review {
  id: string;
  listingId: string;
  sellerId: string;
  reviewerName: string;
  reviewerRole: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItem {
  listingId: string;
  quantityKg: number;
}

export interface TreatmentCartItem {
  productId: string;
  quantity: number;
}

export type DiseaseCategory = "fungal" | "bacterial" | "pest_linked" | "physiological";

export interface MangoDisease {
  id: string;
  name: string;
  scientificName: string;
  localHint: string;
  category: DiseaseCategory;
  severity: "High" | "Moderate" | "Seasonal";
  season: string;
  affectedParts: string;
  image?: string;
  accentTone: "amber" | "emerald" | "teal" | "rose";
  summary: string;
  symptoms: string[];
  preventionSteps: string[];
  organicSolution: string;
  chemicalSolution: string;
  spraySchedule: string;
  preHarvestNote: string;
  recommendedLiquidIds: string[];
}

export type TreatmentCategory =
  | "fungicide"
  | "organic_bio"
  | "bactericide"
  | "immunity_booster"
  | "adjuvant";

export interface TreatmentLiquidProduct {
  id: string;
  name: string;
  brand: string;
  type: TreatmentCategory;
  activeIngredient: string;
  packSizeLabel: string;
  packVolumeMl: number;
  unitLabel: string;
  pricePerUnit: number;
  originalPricePerUnit: number;
  availableUnits: number;
  minOrderUnits: number;
  dosageMlPerLitre: number;
  waterMixGuide: string;
  preHarvestIntervalDays: number;
  isOrganic: boolean;
  rating: number;
  reviewCount: number;
  image: string;
  sellerName: string;
  region: string;
  applicationTiming: string;
  targetDiseaseIds: string[];
  benefits: string[];
  safetyNote: string;
}

export interface OrganicTreatmentSolution {
  id: string;
  name: string;
  tradition: "Vedic Bio-Input" | "Herbal Extract" | "Beneficial Microbe" | "Home Farm Remedy";
  targetIssues: string;
  bestStage: string;
  dilutionRate: string;
  frequency: string;
  prepTime: string;
  image?: string;
  accentTone: "emerald" | "amber" | "teal";
  summary: string;
  ingredients: string[];
  preparationSteps: string[];
  sprayTips: string;
  recommendedLiquidIds: string[];
}

export interface ShipmentEvent {
  id: string;
  status: OrderStatus;
  title: string;
  location: string;
  note: string;
  timestamp: string;
}

export interface OrderItem {
  listingId: string;
  title: string;
  variety: string;
  image: string;
  grade: MangoGrade;
  quantityKg: number;
  unitPrice: number;
  lineTotal: number;
  unitLabel?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerName: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod:
    | "Razorpay UPI"
    | "Razorpay Card"
    | "Razorpay Net Banking"
    | "Razorpay Wallet"
    | "Bank Transfer (NEFT/RTGS)"
    | "Cash on Pickup (20% Advance)"
    | "UPI (Demo)"
    | "Bank Transfer (Demo)"
    | "Card (Demo)"
    | "Cash on Pickup (Demo)";
  paymentStatus:
    | "paid"
    | "paid_demo"
    | "escrow_held"
    | "partial_advance"
    | "pending"
    | "refund_initiated"
    | "refunded";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpayRefundId?: string;
  paymentMode?: "razorpay_live" | "razorpay_sandbox_preview";
  paymentPlan?: "full" | "advance_20";
  amountPaidNow?: number;
  balanceDue?: number;
  gstin?: string;
  bankReference?: string;
  escrowStatus?: "held" | "released" | "refunded";
  billPdfToken?: string;
  billPdfUrl?: string;
  billPhone?: string;
  smsDeliveryStatus?: "sent" | "preview_ready" | "failed";
  smsProvider?: string;
  smsDetail?: string;
  whatsappDeliveryStatus?: "sent" | "preview_ready" | "failed";
  whatsappProvider?: string;
  whatsappDetail?: string;
  billDeliveryMode?: "live" | "partial" | "failed" | "preview";
  billSentAt?: string;
  whatsappShareUrl?: string;
  smsShareUrl?: string;
  shippingAddress: string;
  carrierName: string;
  trackingNote: string;
  estimatedDelivery: string;
  createdAt: string;
  events: ShipmentEvent[];
}

export interface BidRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  variety: string;
  sellerId: string;
  sellerName: string;
  buyerName: string;
  quantityKg: number;
  askingPricePerKg: number;
  offeredPricePerKg: number;
  counterPricePerKg?: number;
  note: string;
  status: BidStatus;
  createdAt: string;
  expiresAt: string;
}

export interface MarketPriceRecord {
  id: string;
  market: string;
  state: string;
  district: string;
  variety: string;
  minPricePerQuintal: number;
  maxPricePerQuintal: number;
  modalPricePerQuintal: number;
  previousModalPerQuintal: number;
  source: string;
  observedAt: string;
  freshness: "demo_recent" | "demo_stale";
  region?: "South" | "West" | "North" | "East" | "Central" | "North-East";
  mandiStatus?: "Open" | "Peak Season" | "Moderate" | "Low Arrivals" | "Off-Season";
  arrivalTonnes?: number;
  demandLevel?: "High" | "Steady" | "Soft";
  apmcCode?: string;
  tradeType?: "Export Hub" | "Domestic" | "Import Hub" | "Export & Import";
  exportStatus?: "Active Export" | "APEDA Packhouse" | "Domestic Only" | "Import Gateway";
  exportDestinations?: string;
  importFrom?: string;
  taluk?: string;
}

export interface PriceAlert {
  id: string;
  variety: string;
  state: string;
  targetPricePerKg: number;
  direction: "below" | "above";
  active: boolean;
  createdAt: string;
}

export interface Dispute {
  id: string;
  orderId: string;
  orderNumber: string;
  raisedBy: string;
  reason: string;
  description: string;
  status: DisputeStatus;
  resolution?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  read: boolean;
  href?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  entity: string;
  detail: string;
  timestamp: string;
}

export interface BidEvent {
  id: string;
  bidId: string;
  actor: string;
  action: "placed" | "countered" | "accepted" | "rejected" | "withdrawn" | "expired";
  pricePerKg: number;
  quantityKg: number;
  note: string;
  timestamp: string;
}

export interface StorageFacility {
  id: string;
  name: string;
  facilityType: "cold_storage" | "packhouse" | "ripening_chamber";
  state: string;
  district: string;
  address: string;
  capacityKg: number;
  availableCapacityKg: number;
  ratePerKgPerDay: number;
  tempRange: string;
  certifications: string[];
  contactPhone: string;
}

export interface StorageBooking {
  id: string;
  facilityId: string;
  facilityName: string;
  quantityKg: number;
  startDate: string;
  endDate: string;
  quotedAmount: number;
  purpose: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
}

export interface DeliveryPartner {
  id: string;
  companyName: string;
  serviceStates: string[];
  refrigerated: boolean;
  vehicleCount: number;
  rating: number;
  verified: boolean;
  contactPhone: string;
}

export interface GpsPoint {
  id: string;
  orderNumber: string;
  latitude: number;
  longitude: number;
  temperatureC?: number;
  provider: string;
  consentConfirmed: boolean;
  note: string;
  recordedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "me" | "other";
  senderName: string;
  body: string;
  timestamp: string;
}

export interface ChatConversation {
  id: string;
  peerName: string;
  peerRole: string;
  listingId?: string;
  listingTitle?: string;
  messages: ChatMessage[];
  unread: number;
}

export interface ExportDocumentItem {
  id: string;
  documentType: string;
  title: string;
  required: boolean;
  status: "missing" | "uploaded" | "under_review" | "verified" | "rejected";
  referenceNumber?: string;
}

export interface QualityCertificateItem {
  id: string;
  exportNumber: string;
  certificateType: string;
  certificateNumber: string;
  issuingAuthority: string;
  issuedOn: string;
  validUntil: string;
  status: "pending" | "verified" | "expired";
}

export interface ExportOrderItem {
  id: string;
  exportNumber: string;
  buyerCompany: string;
  destinationCountry: string;
  destinationPort: string;
  variety: string;
  quantityKg: number;
  incoterms: "FOB" | "CIF" | "EXW" | "DDP" | "FCA";
  hsCode: string;
  declaredValueUsd: number;
  transportMode: "air" | "sea";
  status: "draft" | "compliance_review" | "certified" | "shipped" | "completed";
  documents: ExportDocumentItem[];
  createdAt: string;
}
