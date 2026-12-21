"use client";

import { useMemo, useState } from "react";
import { Check, Globe, Search, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSelector() {
  const { locale, meta, locales, t, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return locales;
    return locales.filter(
      (l) =>
        l.englishName.toLowerCase().includes(query) ||
        l.nativeName.toLowerCase().includes(query) ||
        l.code.toLowerCase().includes(query) ||
        l.script.toLowerCase().includes(query)
    );
  }, [locales, q]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.common.selectLanguage}
        className="flex h-9 items-center gap-1.5 rounded-xl border border-orchard-200 bg-white px-2.5 text-xs font-bold text-orchard-800 transition hover:border-orchard-400 hover:bg-orchard-50"
      >
        <Globe className="h-4 w-4 text-orchard-600" />
        <span className="hidden sm:inline">{meta.nativeName}</span>
        <span className="uppercase sm:hidden">{meta.code}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="animate-fade-up relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-orchard-100 px-6 py-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-orchard-900">
                  <Globe className="h-5 w-5 text-orchard-600" />
                  {t.common.selectLanguage} ({locales.length})
                </h2>
                <p className="mt-0.5 text-xs text-orchard-900/60">
                  English + all 22 Eighth Schedule Indian languages · Saved automatically
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl p-1.5 hover:bg-orchard-50"
                aria-label="Close language selector"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search */}
            <div className="border-b border-orchard-100 px-6 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
                <input
                  type="search"
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search language, native script, or code (e.g., हिन्दी, Tamil, ur)..."
                  className="input pl-9 text-xs"
                />
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 gap-2 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => {
                const active = item.code === locale;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLocale(item.code);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex items-start justify-between rounded-2xl border p-3 text-left transition",
                      active
                        ? "border-orchard-700 bg-orchard-50 ring-2 ring-orchard-500/20"
                        : "border-orchard-100 bg-white hover:border-orchard-300 hover:bg-orchard-50/40"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-orchard-900">
                        {item.nativeName}
                      </p>
                      <p className="text-[11px] text-orchard-900/60">
                        {item.englishName} · <span className="uppercase">{item.code}</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.dir === "rtl" && (
                          <span className="rounded bg-mango-100 px-1.5 py-0.5 text-[9px] font-bold text-mango-800">
                            RTL
                          </span>
                        )}
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[9px] font-semibold",
                            item.reviewStatus === "reviewed"
                              ? "bg-orchard-100 text-orchard-800"
                              : item.reviewStatus === "core_draft"
                              ? "bg-sky-50 text-sky-700"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {item.reviewStatus === "reviewed"
                            ? "Reviewed"
                            : item.reviewStatus === "core_draft"
                            ? "Core UI"
                            : "Partial · EN fallback"}
                        </span>
                      </div>
                    </div>
                    {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-orchard-700" />}
                  </button>
                );
              })}
            </div>

            {/* Legal review policy footer */}
            <div className="border-t border-mango-200 bg-mango-50/80 px-6 py-3 text-[11px] text-mango-900">
              <strong>Policy:</strong> {t.common.paymentLegalNotice}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
