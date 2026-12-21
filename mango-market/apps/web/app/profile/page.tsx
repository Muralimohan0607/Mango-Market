"use client";

import { useState } from "react";
import { RotateCcw, Save, Shield, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { LocaleCode } from "@/lib/i18n/locales";
import type { UserRole } from "@/lib/types";
import { INDIAN_STATES } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { user, updateUserProfile, setRole, resetDemoData } = useStore();
  const { locale, locales, setLocale } = useI18n();

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [state, setState] = useState(user.state);
  const [district, setDistrict] = useState(user.district);
  const [address, setAddress] = useState(user.address);
  const [pincode, setPincode] = useState(user.pincode);
  const [preferredLanguage, setPreferredLanguage] = useState<string>(locale);
  const [prefs, setPrefs] = useState(user.notificationPrefs);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLocale(preferredLanguage as LocaleCode);
    updateUserProfile({
      fullName,
      email,
      phone,
      businessName,
      state,
      district,
      address,
      pincode,
      preferredLanguage: (["en", "hi", "kn", "te", "mr"].includes(preferredLanguage)
        ? preferredLanguage
        : "en") as typeof user.preferredLanguage,
      notificationPrefs: prefs,
    });
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="border-b border-orchard-200/70 pb-5">
        <h1 className="text-3xl font-extrabold text-orchard-900">Profile & Settings</h1>
        <p className="mt-1 text-sm text-orchard-900/65">
          Manage your account info, active workspace role, language preference, and alerts.
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
              <User className="h-5 w-5 text-orchard-600" />
              Account Information
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Business / Farm Name</label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="input"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">District / City</label>
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Delivery / Orchard Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">PIN Code</label>
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Preferred Language ({locales.length} supported)</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => {
                    setPreferredLanguage(e.target.value);
                    setLocale(e.target.value as LocaleCode);
                  }}
                  className="input"
                >
                  {locales.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} — {l.englishName} ({l.code.toUpperCase()}
                      {l.dir === "rtl" ? ", RTL" : ""})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold text-orchard-900">Notification Preferences</h2>
            <p className="mt-1 text-xs text-orchard-900/60">
              Choose how you receive order updates, bid responses, and price alerts.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  ["inApp", "In-app notifications", "Order & bid timeline alerts"],
                  ["email", "Email summaries", "Receipts & weekly mandi digest"],
                  ["sms", "SMS alerts", "OTP & critical dispatch notices"],
                  ["push", "Push notifications", "Real-time counter-offer updates"],
                ] as const
              ).map(([key, title, desc]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-orchard-100 bg-orchard-50/40 p-3.5"
                >
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                    className="mt-0.5 h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
                  />
                  <div>
                    <p className="text-sm font-semibold text-orchard-900">{title}</p>
                    <p className="text-xs text-orchard-900/55">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary px-6 py-3">
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </div>

        {/* Right panel */}
        <div className="space-y-6 lg:col-span-4">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orchard-700 font-display text-xl font-extrabold text-white">
                {user.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold text-orchard-900">{user.fullName}</p>
                <p className="truncate text-xs text-orchard-900/60">{user.businessName}</p>
                <span className="mt-1 inline-flex rounded-full bg-mango-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-mango-800">
                  Active: {user.role}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-orchard-100 pt-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orchard-900/60">
                <Shield className="h-3.5 w-3.5 text-orchard-600" />
                Switch Demo Workspace Role
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(["buyer", "farmer", "seller", "admin"] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRole(role)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition",
                      user.role === role
                        ? "border-orchard-700 bg-orchard-700 text-white"
                        : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card border-red-200 bg-red-50/40 p-5">
            <h3 className="text-sm font-bold text-red-900">Reset Demo Environment</h3>
            <p className="mt-1 text-xs text-red-900/70">
              Restores default listings, orders, bids, wishlist, notifications, and audit logs.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="btn-danger mt-4 w-full text-xs"
            >
              <RotateCcw className="h-4 w-4" />
              Reset All Demo Data
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
