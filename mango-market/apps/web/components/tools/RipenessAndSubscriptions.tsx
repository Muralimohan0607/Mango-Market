"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  SunMedium,
  Thermometer,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatINR } from "@/lib/utils";

interface RipenessStage {
  dayLabel: string;
  title: string;
  colorClass: string;
  firmness: string;
  aroma: string;
  storage: string;
  tip: string;
}

const RIPENESS_STAGES: RipenessStage[] = [
  {
    dayLabel: "Day 1–2",
    title: "Mature Raw (Transit Stage)",
    colorClass: "bg-gradient-to-br from-emerald-600 via-lime-500 to-green-700",
    firmness: "Firm green peel with slight shoulder blush",
    aroma: "Subtle fresh sap scent near stalk",
    storage: "Keep in breathable hay/paper box at 24–28 °C (never fridge yet)",
    tip: "Leave unpacked box lids slightly open so natural ethylene circulates evenly.",
  },
  {
    dayLabel: "Day 3–4",
    title: "Turning Semi-Ripe",
    colorClass: "bg-gradient-to-br from-lime-400 via-yellow-400 to-emerald-500",
    firmness: "Lightly yields only at the stem shoulder",
    aroma: "Sweet citrus-floral aroma beginning to lift",
    storage: "Keep wrapped loosely in paddy straw or cotton cloth in a warm room",
    tip: "Carbide-free ripening takes patience — avoid direct bright midday sunlight.",
  },
  {
    dayLabel: "Day 5–7",
    title: "Peak Eating Ripe",
    colorClass: "bg-gradient-to-br from-amber-300 via-mango-400 to-orange-500",
    firmness: "Gently plump & velvety under soft thumb press",
    aroma: "Rich honey-sweet tropical fragrance fills the room",
    storage: "Enjoy at room temp or chill at 10–12 °C for up to 3 days",
    tip: "Soak 20 minutes in cool water before slicing for peak refreshing sweetness.",
  },
  {
    dayLabel: "Day 8+",
    title: "Soft & Pulp-Ready",
    colorClass: "bg-gradient-to-br from-orange-400 via-amber-600 to-orange-700",
    firmness: "Very soft skin with deep golden hue",
    aroma: "Intense syrupy aroma",
    storage: "Freeze sliced cheeks or fresh aamras puree immediately",
    tip: "Ideal for thick mango milkshake, aamras, sorbet, or natural chutney.",
  },
];

interface BoxSubscription {
  id: string;
  variety: string;
  boxKg: number;
  frequency: "Weekly" | "Bi-weekly";
  deliveryDay: "Saturday" | "Sunday" | "Wednesday";
  pricePerBox: number;
  status: "active" | "paused";
  createdAt: string;
}

const SUB_CATALOG = [
  { variety: "Alphonso (Ratnagiri GI)", pricePerKg: 340 },
  { variety: "Gir Kesar (Talala)", pricePerKg: 260 },
  { variety: "Banganapalli (Andhra)", pricePerKg: 190 },
  { variety: "Dashehari (Malihabad)", pricePerKg: 210 },
];

const SUB_STORAGE_KEY = "mango-market-box-subscriptions-v1";

export function RipenessAndSubscriptions({ mode }: { mode: "ripeness" | "subscriptions" }) {
  const { pushToast } = useStore();
  const [stageIdx, setStageIdx] = useState(2);

  // Subscription state
  const [variety, setVariety] = useState(SUB_CATALOG[0].variety);
  const [boxKg, setBoxKg] = useState(5);
  const [frequency, setFrequency] = useState<"Weekly" | "Bi-weekly">("Weekly");
  const [deliveryDay, setDeliveryDay] = useState<"Saturday" | "Sunday" | "Wednesday">("Saturday");
  const [subs, setSubs] = useState<BoxSubscription[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SUB_STORAGE_KEY);
      if (saved) setSubs(JSON.parse(saved) as BoxSubscription[]);
    } catch {
      // ignore
    }
  }, []);

  const persistSubs = (next: BoxSubscription[]) => {
    setSubs(next);
    try {
      window.localStorage.setItem(SUB_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const selectedMeta = SUB_CATALOG.find((c) => c.variety === variety) ?? SUB_CATALOG[0];
  const discountPct = frequency === "Weekly" ? 8 : 5;
  const pricePerBox = Math.round(selectedMeta.pricePerKg * boxKg * (1 - discountPct / 100));

  const createSubscription = () => {
    const newSub: BoxSubscription = {
      id: `sub-${Date.now()}`,
      variety,
      boxKg,
      frequency,
      deliveryDay,
      pricePerBox,
      status: "active",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persistSubs([newSub, ...subs]);
    pushToast({
      title: "Peak box subscription started (demo)",
      description: `${boxKg} kg ${variety} · ${frequency} on ${deliveryDay}`,
      variant: "success",
    });
  };

  const toggleSubStatus = (id: string) => {
    persistSubs(
      subs.map((s) =>
        s.id === id ? { ...s, status: s.status === "active" ? "paused" : "active" } : s
      )
    );
  };

  const deleteSub = (id: string) => {
    persistSubs(subs.filter((s) => s.id !== id));
    pushToast({ title: "Subscription cancelled", variant: "info" });
  };

  if (mode === "ripeness") {
    const stage = RIPENESS_STAGES[stageIdx];
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card space-y-5 p-6 lg:col-span-7">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-orchard-950">
              <SunMedium className="h-5 w-5 text-mango-600" />
              Carbide-Free Ripeness &amp; Storage Guide
            </h2>
            <p className="mt-1 text-sm text-orchard-900/65">
              Slide through each day after harvest to handle naturally ripened mangoes safely and
              preserve peak sweetness.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RIPENESS_STAGES.map((st, idx) => (
              <button
                key={st.dayLabel}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left transition",
                  idx === stageIdx
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                )}
              >
                <p className="text-[11px] font-bold opacity-80">{st.dayLabel}</p>
                <p className="mt-0.5 truncate text-xs font-extrabold">{st.title.split(" ")[0]}</p>
              </button>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-orchard-100 bg-mango-50/50 p-5">
            <div className="flex items-center gap-4">
              <div
                className={cn("h-16 w-16 shrink-0 rounded-full shadow-md", stage.colorClass)}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold text-mango-800">{stage.dayLabel}</p>
                <h3 className="font-display text-xl font-extrabold text-orchard-950">
                  {stage.title}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-bold text-orchard-950">Touch &amp; Firmness</p>
                <p className="mt-1 text-orchard-900/75">{stage.firmness}</p>
              </div>
              <div className="rounded-xl bg-white p-3.5">
                <p className="font-bold text-orchard-950">Aroma Sign</p>
                <p className="mt-1 text-orchard-900/75">{stage.aroma}</p>
              </div>
              <div className="rounded-xl bg-white p-3.5 sm:col-span-2">
                <p className="flex items-center gap-1.5 font-bold text-orchard-950">
                  <Thermometer className="h-3.5 w-3.5 text-orchard-700" />
                  Storage Guidance
                </p>
                <p className="mt-1 text-orchard-900/75">{stage.storage}</p>
                <p className="mt-1.5 font-semibold text-orchard-800">Tip: {stage.tip}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card space-y-4 bg-orchard-950 p-6 text-white lg:col-span-5">
          <p className="text-xs font-semibold text-mango-300">Natural Ripening Checklist</p>
          <h3 className="font-display text-xl font-extrabold">
            How to spot carbide-free mangoes
          </h3>
          <ul className="space-y-3 text-xs leading-relaxed text-white/85">
            {[
              "Uniform pale lemon-yellow skin with zero green patches can indicate artificial gas ripening — natural mangoes show soft blush gradients.",
              "Authentic Alphonso and Kesar release a gentle sweet aroma right around the stem end before slicing.",
              "Never refrigerate green raw mangoes — cold below 12 °C halts sugar development permanently.",
              "Keep a breathable cotton cloth or paddy straw layer inside ripening cartons for steady warmth.",
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mango-300" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="card space-y-5 p-6 lg:col-span-6">
        <div>
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-orchard-950">
            <CalendarCheck className="h-5 w-5 text-orchard-700" />
            Seasonal Peak Box Subscriptions
          </h2>
          <p className="mt-1 text-sm text-orchard-900/65">
            Schedule recurring farm-fresh mango boxes during peak harvest season (demo plan — no
            payment charged).
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="sub-variety" className="label">
              Choose Mango Variety
            </label>
            <select
              id="sub-variety"
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              className="input"
            >
              {SUB_CATALOG.map((item) => (
                <option key={item.variety} value={item.variety}>
                  {item.variety} — ₹{item.pricePerKg}/kg base
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[3, 5, 10].map((kg) => (
              <button
                key={kg}
                type="button"
                onClick={() => setBoxKg(kg)}
                className={cn(
                  "rounded-xl border py-2.5 text-sm font-bold transition tabular-nums",
                  boxKg === kg
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                )}
              >
                {kg} kg Box
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sub-freq" className="label">
                Delivery Frequency
              </label>
              <select
                id="sub-freq"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as "Weekly" | "Bi-weekly")}
                className="input"
              >
                <option value="Weekly">Weekly (Save 8%)</option>
                <option value="Bi-weekly">Bi-weekly (Save 5%)</option>
              </select>
            </div>
            <div>
              <label htmlFor="sub-day" className="label">
                Preferred Day
              </label>
              <select
                id="sub-day"
                value={deliveryDay}
                onChange={(e) =>
                  setDeliveryDay(e.target.value as "Saturday" | "Sunday" | "Wednesday")
                }
                className="input"
              >
                <option value="Saturday">Saturday Morning</option>
                <option value="Sunday">Sunday Morning</option>
                <option value="Wednesday">Wednesday Evening</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-mango-50 p-4">
            <div>
              <p className="text-xs font-semibold text-mango-900">
                Sample box price ({discountPct}% subscriber savings)
              </p>
              <p className="font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
                {formatINR(pricePerBox)}{" "}
                <span className="text-xs font-semibold text-orchard-900/60">
                  / {frequency.toLowerCase()} box
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={createSubscription}
              className="btn-primary text-xs"
            >
              Start Plan
            </button>
          </div>
        </div>
      </div>

      <div className="card space-y-4 p-6 lg:col-span-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold text-orchard-950">
            Your Scheduled Boxes ({subs.length})
          </h3>
          <span className="text-xs text-orchard-900/55">Saved locally</span>
        </div>

        {subs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orchard-200 bg-orchard-50/40 p-8 text-center text-sm text-orchard-900/60">
            No active mango subscriptions yet. Pick a variety and box size on the left to schedule
            your first peak-season delivery.
          </div>
        ) : (
          <div className="space-y-3">
            {subs.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orchard-200 p-4"
              >
                <div>
                  <p className="text-sm font-bold text-orchard-950">
                    {sub.boxKg} kg {sub.variety}
                  </p>
                  <p className="text-xs text-orchard-900/65 tabular-nums">
                    {sub.frequency} · {sub.deliveryDay} · {formatINR(sub.pricePerBox)} / box ·{" "}
                    <span
                      className={cn(
                        "font-bold",
                        sub.status === "active" ? "text-orchard-700" : "text-amber-700"
                      )}
                    >
                      {sub.status === "active" ? "Active" : "Paused"}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleSubStatus(sub.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-orchard-200 px-2.5 text-xs font-bold text-orchard-900 hover:bg-orchard-50"
                  >
                    {sub.status === "active" ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5" /> Resume
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSub(sub.id)}
                    aria-label="Cancel subscription"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
