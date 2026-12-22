"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronRight, Globe, Search, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSelector({
  fullWidth = false,
  className,
}: {
  fullWidth?: boolean;
  className?: string;
}) {
  const { locale, meta, locales, t, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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

  const modal =
    open && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.common.selectLanguage}
          >
            <div
              className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <div className="animate-fade-up relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-mango-200 bg-white shadow-2xl">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-mango-100 px-6 py-4">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-orchard-900">
                    <Globe className="h-5 w-5 text-mango-600" />
                    {t.common.selectLanguage} ({locales.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-orchard-900/60">
                    English + all 22 Eighth Schedule Indian languages · Saved automatically
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl p-1.5 text-orchard-900/70 hover:bg-mango-50 hover:text-orchard-900"
                  aria-label="Close language selector"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Search */}
              <div className="border-b border-mango-100 px-6 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mango-700/70" />
                  <input
                    type="search"
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search language, native script, or code (e.g., हिन्दी, ಕನ್ನಡ, Tamil, ur)..."
                    className="input pl-9 text-xs"
                  />
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 gap-2 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.length === 0 ? (
                  <p className="col-span-full py-8 text-center text-xs text-orchard-900/60">
                    No matching language found for &ldquo;{q}&rdquo;.
                  </p>
                ) : (
                  filtered.map((item) => {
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
                          "flex items-start justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98]",
                          active
                            ? "border-mango-500 bg-mango-50 ring-2 ring-mango-300/40"
                            : "border-mango-100 bg-white hover:border-mango-300 hover:bg-mango-50/50"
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
                        {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Legal review policy footer */}
              <div className="border-t border-mango-200 bg-mango-50/80 px-6 py-3 text-[11px] text-mango-900">
                <strong>Policy:</strong> {t.common.paymentLegalNotice}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQ("");
          setOpen(true);
        }}
        aria-label={t.common.selectLanguage}
        className={cn(
          fullWidth
            ? "flex w-full items-center justify-between gap-2 rounded-xl border border-mango-200 bg-mango-50/60 px-3.5 py-2.5 text-left text-xs font-bold text-orchard-900 transition hover:border-mango-400 hover:bg-mango-50"
            : "flex h-9 w-full items-center justify-between gap-1.5 rounded-xl border border-mango-200 bg-white px-2.5 text-xs font-bold text-orchard-900 transition hover:border-mango-400 hover:bg-mango-50",
          className
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-mango-700" />
          <span className="truncate">
            {fullWidth ? t.common.selectLanguage : meta.nativeName}
          </span>
        </span>
        {fullWidth ? (
          <span className="flex shrink-0 items-center gap-1 text-mango-800">
            <span>{meta.nativeName}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        ) : (
          <span className="shrink-0 text-[10px] font-semibold uppercase text-orchard-900/55">
            {meta.code}
          </span>
        )}
      </button>

      {modal}
    </>
  );
}
