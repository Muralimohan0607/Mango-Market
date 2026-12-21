"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Navigation,
  Snowflake,
  Truck,
} from "lucide-react";
import { useAdvancedStore } from "@/lib/advanced-store";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime, formatINR } from "@/lib/utils";

export default function LogisticsPage() {
  const { orders } = useStore();
  const {
    storageFacilities,
    storageBookings,
    deliveryPartners,
    gpsPoints,
    bookStorage,
    addDeliveryPartner,
    togglePartnerVerified,
    recordGpsPoint,
  } = useAdvancedStore();

  // Storage booking state
  const [selectedFacility, setSelectedFacility] = useState(storageFacilities[0]?.id ?? "");
  const [qtyKg, setQtyKg] = useState(500);
  const [startDate, setStartDate] = useState("2026-12-21");
  const [endDate, setEndDate] = useState("2026-12-25");
  const [purpose, setPurpose] = useState("Pre-cooling & storage");
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Add partner state
  const [partnerName, setPartnerName] = useState("");
  const [partnerStates, setPartnerStates] = useState("Maharashtra, Karnataka");
  const [partnerPhone, setPartnerPhone] = useState("");
  const [partnerReefer, setPartnerReefer] = useState(true);

  // GPS update state
  const [orderNum, setOrderNum] = useState(orders[0]?.orderNumber ?? "MM-2026-1042");
  const [lat, setLat] = useState("15.8497");
  const [lng, setLng] = useState("74.4977");
  const [tempC, setTempC] = useState("13.2");
  const [gpsNote, setGpsNote] = useState("Driver check-in at Belagavi highway plaza");
  const [consent, setConsent] = useState(false);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setBookingError(null);
    const res = bookStorage({
      facilityId: selectedFacility,
      quantityKg: qtyKg,
      startDate,
      endDate,
      purpose,
    });
    if (!res.ok) setBookingError(res.error ?? "Booking failed.");
  }

  function handleAddPartner(e: React.FormEvent) {
    e.preventDefault();
    if (!partnerName.trim()) return;
    addDeliveryPartner({
      companyName: partnerName.trim(),
      serviceStates: partnerStates.split(",").map((s) => s.trim()).filter(Boolean),
      refrigerated: partnerReefer,
      vehicleCount: 5,
      contactPhone: partnerPhone.trim() || "+91 90000 00000",
    });
    setPartnerName("");
    setPartnerPhone("");
  }

  function handleGpsSubmit(e: React.FormEvent) {
    e.preventDefault();
    recordGpsPoint({
      orderNumber: orderNum,
      latitude: Number(lat),
      longitude: Number(lng),
      temperatureC: Number(tempC),
      provider: "manual_device_update (GPS_API_KEY not configured)",
      consentConfirmed: consent,
      note: gpsNote,
    });
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="border-b border-orchard-200/70 pb-6">
        <Badge tone="green" className="mb-2">
          <Truck className="h-3 w-3" /> Cold-Chain & Logistics Network
        </Badge>
        <h1 className="text-3xl font-extrabold text-orchard-900 sm:text-4xl">
          Logistics, Cold Storage & GPS Updates
        </h1>
        <p className="mt-1.5 text-sm text-orchard-900/65">
          Manage delivery partners, reserve cold-storage & ripening capacity, and record
          consent-gated GPS check-ins.
        </p>
      </div>

      {/* Cold Storage Directory & Booking */}
      <section className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-orchard-900">
            <Snowflake className="h-5 w-5 text-sky-600" />
            Cold Storage, Packhouses & Ripening Chambers
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {storageFacilities.map((f) => {
              const pct = Math.round((f.availableCapacityKg / f.capacityKg) * 100);
              return (
                <div key={f.id} className="card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="blue" className="capitalize">
                        {f.facilityType.replace("_", " ")}
                      </Badge>
                      <h3 className="mt-2 font-bold text-orchard-900">{f.name}</h3>
                    </div>
                    <span className="text-right text-xs font-extrabold text-orchard-800">
                      ₹{f.ratePerKgPerDay}/kg/day
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-orchard-900/60">
                    <MapPin className="h-3.5 w-3.5 text-orchard-600" />
                    {f.district}, {f.state} · {f.tempRange}
                  </p>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px]">
                      <span>Available capacity</span>
                      <strong className="text-orchard-800">
                        {f.availableCapacityKg.toLocaleString("en-IN")} /{" "}
                        {f.capacityKg.toLocaleString("en-IN")} kg
                      </strong>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-orchard-100">
                      <div className="h-full bg-orchard-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {f.certifications.map((c) => (
                      <Badge key={c} tone="yellow">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Booking Form */}
        <div className="lg:col-span-4">
          <form onSubmit={handleBook} className="card sticky top-28 p-5">
            <h3 className="text-base font-bold text-orchard-900">Book Storage Capacity</h3>
            <p className="mt-0.5 text-xs text-orchard-900/55">
              Prevents overbooking by checking & deducting live capacity.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Facility</label>
                <select
                  value={selectedFacility}
                  onChange={(e) => setSelectedFacility(e.target.value)}
                  className="input"
                >
                  {storageFacilities.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.district})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Quantity (kg)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={qtyKg}
                  onChange={(e) => setQtyKg(Number(e.target.value))}
                  className="input"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label className="label">Purpose</label>
                <input
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="input"
                />
              </div>
              {bookingError && (
                <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700">{bookingError}</p>
              )}
              <button type="submit" className="btn-primary w-full">
                Confirm Capacity Booking
              </button>
            </div>

            {storageBookings.length > 0 && (
              <div className="mt-5 border-t border-orchard-100 pt-4">
                <p className="text-xs font-bold uppercase text-orchard-900/55">
                  Recent Bookings ({storageBookings.length})
                </p>
                <div className="mt-2 space-y-2">
                  {storageBookings.slice(0, 3).map((b) => (
                    <div key={b.id} className="rounded-lg bg-orchard-50 p-2.5 text-xs">
                      <p className="font-bold text-orchard-900">{b.facilityName}</p>
                      <p className="text-orchard-900/65">
                        {b.quantityKg} kg · {b.startDate} → {b.endDate} ·{" "}
                        <strong>{formatINR(b.quotedAmount)}</strong>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Delivery Partners & Consent-Gated GPS */}
      <section className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Delivery Partners */}
        <div className="card p-6 lg:col-span-6">
          <h2 className="text-lg font-bold text-orchard-900">Delivery Partner Directory</h2>
          <div className="mt-4 space-y-3">
            {deliveryPartners.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orchard-100 bg-orchard-50/40 p-3.5 text-xs"
              >
                <div>
                  <p className="flex items-center gap-1.5 font-bold text-orchard-900">
                    {p.companyName}
                    {p.verified && <CheckCircle2 className="h-3.5 w-3.5 text-orchard-600" />}
                  </p>
                  <p className="text-orchard-900/60">
                    {p.serviceStates.join(", ")} · {p.vehicleCount} vehicles · {p.contactPhone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {p.refrigerated && <Badge tone="blue">Reefer</Badge>}
                  <button
                    type="button"
                    onClick={() => togglePartnerVerified(p.id)}
                    className="btn-secondary px-2.5 py-1 text-[11px]"
                  >
                    {p.verified ? "Unverify" : "Verify"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPartner} className="mt-5 grid grid-cols-1 gap-2.5 border-t border-orchard-100 pt-4 sm:grid-cols-2">
            <input
              required
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Partner company name"
              className="input text-xs"
            />
            <input
              value={partnerPhone}
              onChange={(e) => setPartnerPhone(e.target.value)}
              placeholder="Contact phone"
              className="input text-xs"
            />
            <input
              value={partnerStates}
              onChange={(e) => setPartnerStates(e.target.value)}
              placeholder="States (comma separated)"
              className="input text-xs sm:col-span-2"
            />
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={partnerReefer}
                onChange={(e) => setPartnerReefer(e.target.checked)}
                className="h-4 w-4 accent-orchard-700"
              />
              Refrigerated reefer fleet
            </label>
            <button type="submit" className="btn-primary py-2 text-xs">
              Register Partner
            </button>
          </form>
        </div>

        {/* GPS Updates */}
        <div className="card p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
              <Navigation className="h-5 w-5 text-orchard-600" />
              GPS Delivery Check-Ins
            </h2>
            <Badge tone="yellow">Manual / Consent-Gated</Badge>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-mango-300 bg-mango-50 p-3 text-[11px] text-mango-900">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>
              Automated fleet GPS requires a contracted provider key (<code>GPS_API_KEY</code>).
              This console logs real device/driver-submitted coordinates only after explicit consent.
            </p>
          </div>

          <form onSubmit={handleGpsSubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Order #</label>
                <select value={orderNum} onChange={(e) => setOrderNum(e.target.value)} className="input text-xs">
                  {orders.map((o) => (
                    <option key={o.id} value={o.orderNumber}>
                      {o.orderNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Reefer Temp (°C)</label>
                <input value={tempC} onChange={(e) => setTempC(e.target.value)} className="input text-xs" />
              </div>
              <div>
                <label className="label">Latitude</label>
                <input value={lat} onChange={(e) => setLat(e.target.value)} className="input text-xs" />
              </div>
              <div>
                <label className="label">Longitude</label>
                <input value={lng} onChange={(e) => setLng(e.target.value)} className="input text-xs" />
              </div>
            </div>
            <input
              value={gpsNote}
              onChange={(e) => setGpsNote(e.target.value)}
              placeholder="Location / checkpoint note"
              className="input text-xs"
            />
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-orchard-900">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="h-4 w-4 accent-orchard-700"
              />
              Driver / transporter confirmed location-sharing consent
            </label>
            <button type="submit" className="btn-primary w-full text-xs">
              Record GPS Telemetry Point
            </button>
          </form>

          {gpsPoints.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-orchard-100 pt-3">
              {gpsPoints.slice(0, 4).map((g) => (
                <div key={g.id} className="rounded-xl bg-orchard-50 px-3 py-2 text-xs">
                  <div className="flex justify-between font-bold text-orchard-900">
                    <span>
                      {g.orderNumber} · {g.latitude}, {g.longitude}
                    </span>
                    {g.temperatureC !== undefined && <span>{g.temperatureC}°C</span>}
                  </div>
                  <p className="text-[11px] text-orchard-900/60">
                    {g.note} · {formatDateTime(g.recordedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
