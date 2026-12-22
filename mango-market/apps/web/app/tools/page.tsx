"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Calculator, CalendarCheck, SunMedium, Truck } from "lucide-react";
import { ProfitCalculator } from "@/components/tools/ProfitCalculator";
import { RipenessAndSubscriptions } from "@/components/tools/RipenessAndSubscriptions";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { cn } from "@/lib/utils";

type ToolsTab = "profit" | "ripeness" | "subscriptions";

export default function ToolsPage() {
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";
  const [tab, setTab] = useState<ToolsTab>("profit");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash === "#ripeness") setTab("ripeness");
    else if (window.location.hash === "#subscriptions") setTab("subscriptions");
  }, []);

  const heading = isKn
    ? "ತೋಟದ ಉಪಕರಣಗಳು & ಬಾಕ್ಸ್ ಪ್ಲಾನ್"
    : locale === "en"
    ? "Orchard Tools & Subscriptions"
    : `${pack.features.profit.title} · ${pack.features.ripenessSubs.title}`;

  const subheading = isKn
    ? "ಮಂಡಿ ದರದೊಂದಿಗೆ ನಿಮ್ಮ ಬೆಳೆಯ ಲಾಭ ಲೆಕ್ಕ ಹಾಕಿ, ಸಹಜವಾಗಿ ಹಣ್ಣಾಗುವ ಹಂತಗಳನ್ನು ತಿಳಿದುಕೊಳ್ಳಿ ಮತ್ತು ವಾರದ ಮಾವು ಬಾಕ್ಸ್ ಚಂದಾದಾರಿಕೆ ನಿರ್ವಹಿಸಿ."
    : locale === "en"
    ? "Plan harvest profits against mandi rates, track natural carbide-free ripening stages, and schedule recurring peak-season mango boxes."
    : `${pack.features.profit.description} ${pack.features.ripenessSubs.description}`;

  const nativeSummary =
    tab === "profit"
      ? pack.features.profit.description
      : isKn
      ? tab === "ripeness"
        ? "ಕಾರ್ಬೈಡ್ ರಹಿತವಾಗಿ ಮಾವು ಹಣ್ಣಾಗುವ ಹಂತಗಳನ್ನು ನೋಡಲು ದಿನಗಳ ಸ್ಲೈಡರ್ ಬಳಸಿ. ಬಣ್ಣ, ಪರಿಮಳ ಮತ್ತು ಸಂಗ್ರಹಣಾ ತಾಪಮಾನದ ಸಲಹೆಗಳನ್ನು ಇಲ್ಲಿ ತಿಳಿಯಬಹುದು."
        : "ವಾರಕ್ಕೊಮ್ಮೆ ಅಥವಾ 15 ದಿನಗಳಿಗೊಮ್ಮೆ ತಾಜಾ ಮಾವು ಬಾಕ್ಸ್ ವಿತರಣೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಯಾವಾಗ ಬೇಕಾದರೂ ಪ್ಲಾನ್ ನಿಲ್ಲಿಸಬಹುದು ಅಥವಾ ಮತ್ತೆ ಆರಂಭಿಸಬಹುದು."
      : locale === "en"
      ? undefined
      : pack.features.ripenessSubs.description;

  return (
    <div dir={meta.dir} className="container-app py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold text-mango-700">
            {isKn ? "ರೈತರು ಮತ್ತು ಗ್ರಾಹಕರ ಟೂಲ್‌ಕಿಟ್" : pack.roleLabel}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-orchard-950 sm:text-4xl">
            {heading}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">{subheading}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/crop-care#calendar" className="btn-secondary text-xs">
            {pack.features.calendar.cta}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/wholesale" className="btn-mango text-xs">
            <Truck className="h-3.5 w-3.5" />
            {pack.features.wholesale.cta}
          </Link>
        </div>
      </div>

      <ReadInLanguageBar
        className="mt-5"
        title={heading}
        nativeText={nativeSummary}
        readText={
          tab === "profit"
            ? "Use the Farm-to-Market Profit Calculator to enter acres, trees, yield per tree, grade split, and orchard costs, then compare your net profit against current sample mandi rates."
            : tab === "ripeness"
            ? "Use the Carbide-Free Ripeness and Storage Guide to move the day slider, check natural skin color, aroma, and storage temperature tips for mangoes."
            : "Schedule a weekly or bi-weekly peak-season mango box subscription. You can pause, resume, or cancel your delivery plan anytime."
        }
      />

      <div className="mt-6 inline-flex w-full flex-wrap gap-1 rounded-xl bg-orchard-100/70 p-1 sm:w-auto">
        {(
          [
            {
              id: "profit",
              label: isKn ? "ಲಾಭ ಕ್ಯಾಲ್ಕುಲೇಟರ್" : locale === "en" ? "Profit Calculator" : pack.features.profit.cta,
              icon: Calculator,
            },
            {
              id: "ripeness",
              label: isKn ? "ಹಣ್ಣಾಗುವ & ಸಂಗ್ರಹಣೆ" : locale === "en" ? "Ripeness & Storage" : pack.features.ripenessSubs.secondary,
              icon: SunMedium,
            },
            {
              id: "subscriptions",
              label: isKn ? "ವಾರದ ಬಾಕ್ಸ್ ಪ್ಲಾನ್" : locale === "en" ? "Weekly Box Subscriptions" : pack.features.ripenessSubs.cta,
              icon: CalendarCheck,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap sm:flex-none sm:text-sm",
                active
                  ? "bg-white text-orchard-950 shadow-sm"
                  : "text-orchard-900/70 hover:text-orchard-950"
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-orchard-700" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {tab === "profit" && <ProfitCalculator />}
        {tab === "ripeness" && <RipenessAndSubscriptions mode="ripeness" />}
        {tab === "subscriptions" && <RipenessAndSubscriptions mode="subscriptions" />}
      </div>
    </div>
  );
}
