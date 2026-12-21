"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LOCALE_MAP, SUPPORTED_LOCALES, type LocaleCode, type LocaleMeta } from "./locales";
import { getTranslationPack, type TranslationPack } from "./messages";
import { matchesMultilingualSearch } from "./search-aliases";
import { getApiBaseUrl, getStoredAccessToken, mangoApi } from "../api-client";

const LANG_STORAGE_KEY = "mango-market-locale-v1";

interface I18nContextValue {
  locale: LocaleCode;
  meta: LocaleMeta;
  locales: LocaleMeta[];
  t: TranslationPack;
  setLocale: (code: LocaleCode) => void;
  translateVariety: (name: string) => string;
  formatCurrency: (amount: number) => string;
  formatNumber: (value: number) => string;
  formatDateLocalized: (iso: string) => string;
  matchesSearch: (query: string, haystack: string) => boolean;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  // Hydrate saved locale preference
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY) as LocaleCode | null;
      if (saved && LOCALE_MAP[saved]) {
        setLocaleState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Keep <html lang="..." dir="ltr|rtl"> synchronized for accessibility & RTL scripts (ur, sd, ks)
  useEffect(() => {
    const meta = LOCALE_MAP[locale];
    if (typeof document !== "undefined") {
      document.documentElement.lang = meta.code;
      document.documentElement.dir = meta.dir;
    }
  }, [locale]);

  const setLocale = useCallback((code: LocaleCode) => {
    if (!LOCALE_MAP[code]) return;
    setLocaleState(code);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // ignore
    }
    // Best-effort sync to backend when signed in
    if (getApiBaseUrl() && getStoredAccessToken()) {
      mangoApi.updateMe({ preferred_language: code }).catch(() => {
        // Ignore network errors while keeping local preference active
      });
    }
  }, []);

  const meta = LOCALE_MAP[locale];
  const t = useMemo(() => getTranslationPack(locale), [locale]);

  const formatCurrency = useCallback(
    (amount: number) => {
      try {
        return new Intl.NumberFormat(meta.intlLocale, {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(amount);
      } catch {
        return `₹${Math.round(amount).toLocaleString("en-IN")}`;
      }
    },
    [meta.intlLocale]
  );

  const formatNumber = useCallback(
    (value: number) => {
      try {
        return new Intl.NumberFormat(meta.intlLocale).format(value);
      } catch {
        return value.toLocaleString("en-IN");
      }
    },
    [meta.intlLocale]
  );

  const formatDateLocalized = useCallback(
    (iso: string) => {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return iso;
      try {
        return new Intl.DateTimeFormat(meta.intlLocale, {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(date);
      } catch {
        return date.toDateString();
      }
    },
    [meta.intlLocale]
  );

  const translateVariety = useCallback(
    (name: string) => t.varieties[name] ?? name,
    [t.varieties]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      meta,
      locales: SUPPORTED_LOCALES,
      t,
      setLocale,
      translateVariety,
      formatCurrency,
      formatNumber,
      formatDateLocalized,
      matchesSearch: matchesMultilingualSearch,
    }),
    [locale, meta, t, setLocale, translateVariety, formatCurrency, formatNumber, formatDateLocalized]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
