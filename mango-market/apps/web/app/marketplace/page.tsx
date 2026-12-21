"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Grid3X3,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import type { MangoGrade } from "@/lib/types";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, formatINR } from "@/lib/utils";

const GRADES: MangoGrade[] = ["Export A+", "Grade A", "Grade B", "Processing"];

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const { listings } = useStore();
  const { t, translateVariety, matchesSearch, formatCurrency } = useI18n();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [variety, setVariety] = useState(searchParams.get("variety") ?? "all");
  const [state, setState] = useState("all");
  const [grade, setGrade] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState(500);
  const [onlyOrganic, setOnlyOrganic] = useState(false);
  const [onlyGi, setOnlyGi] = useState(false);
  const [onlyExport, setOnlyExport] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(true);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "rating" | "newest">("featured");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const visibleListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings
      .filter((l) => l.status === "active" || (!inStockOnly && l.status === "sold_out"))
      .filter((l) => {
        if (q) {
          const hay = `${l.title} ${l.variety} ${l.state} ${l.district} ${l.description} ${l.isOrganic ? "organic" : ""}`;
          if (!matchesSearch(q, hay)) return false;
        }
        if (variety !== "all" && l.variety !== variety) return false;
        if (state !== "all" && l.state !== state) return false;
        if (grade !== "all" && l.grade !== grade) return false;
        if (l.pricePerKg > maxPrice) return false;
        if (onlyOrganic && !l.isOrganic) return false;
        if (onlyGi && !l.giTagged) return false;
        if (onlyExport && !l.exportReady) return false;
        if (inStockOnly && l.availableQuantityKg <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "price_asc":
            return a.pricePerKg - b.pricePerKg;
          case "price_desc":
            return b.pricePerKg - a.pricePerKg;
          case "rating":
            return b.rating - a.rating;
          case "newest":
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          default:
            return b.reviewCount - a.reviewCount;
        }
      });
  }, [listings, query, variety, state, grade, maxPrice, onlyOrganic, onlyGi, onlyExport, inStockOnly, sortBy]);

  const activeFilterCount =
    (variety !== "all" ? 1 : 0) +
    (state !== "all" ? 1 : 0) +
    (grade !== "all" ? 1 : 0) +
    (maxPrice < 500 ? 1 : 0) +
    (onlyOrganic ? 1 : 0) +
    (onlyGi ? 1 : 0) +
    (onlyExport ? 1 : 0);

  function resetFilters() {
    setQuery("");
    setVariety("all");
    setState("all");
    setGrade("all");
    setMaxPrice(500);
    setOnlyOrganic(false);
    setOnlyGi(false);
    setOnlyExport(false);
    setInStockOnly(true);
    setSortBy("featured");
  }

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-orchard-900">
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-orchard-700 hover:underline"
        >
          Reset all
        </button>
      </div>

      <div>
        <label className="label">Mango Variety</label>
        <select value={variety} onChange={(e) => setVariety(e.target.value)} className="input">
          <option value="all">All varieties</option>
          {MANGO_VARIETIES.map((v) => (
            <option key={v} value={v}>
              {translateVariety(v)} ({v})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Origin State</label>
        <select value={state} onChange={(e) => setState(e.target.value)} className="input">
          <option value="all">All states</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Quality Grade</label>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setGrade("all")}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
              grade === "all"
                ? "border-orchard-700 bg-orchard-700 text-white"
                : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
            )}
          >
            All
          </button>
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                grade === g
                  ? "border-orchard-700 bg-orchard-700 text-white"
                  : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-orchard-800/80">
            Max Price / kg
          </label>
          <span className="text-xs font-extrabold text-orchard-800">{formatCurrency(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={50}
          max={500}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-orchard-700"
        />
        <div className="mt-1 flex justify-between text-[10px] text-orchard-900/50">
          <span>₹50</span>
          <span>₹500</span>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-orchard-100 pt-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-orchard-900">
          <input
            type="checkbox"
            checked={onlyOrganic}
            onChange={(e) => setOnlyOrganic(e.target.checked)}
            className="h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
          />
          Organic certified only
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-orchard-900">
          <input
            type="checkbox"
            checked={onlyGi}
            onChange={(e) => setOnlyGi(e.target.checked)}
            className="h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
          />
          GI Tagged origin
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-orchard-900">
          <input
            type="checkbox"
            checked={onlyExport}
            onChange={(e) => setOnlyExport(e.target.checked)}
            className="h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
          />
          Export-ready packhouse
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-orchard-900">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
          />
          In stock only
        </label>
      </div>
    </div>
  );

  return (
    <div className="container-app py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex rounded-full bg-mango-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-mango-800">
            Farmer Asking Prices · Demo Catalogue
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            Mango Marketplace
          </h1>
          <p className="mt-1.5 text-sm text-orchard-900/65">
            Compare verified harvests across India by variety, grade, certification, and origin.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="input pl-9"
          />
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-7 lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="card sticky top-28 p-5">{filterPanel}</div>
        </aside>

        {/* Mobile filter drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-orchard-950/50 backdrop-blur-sm"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-orchard-100 pb-3">
                <span className="font-display text-base font-bold text-orchard-900">
                  Refine Catalogue
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1.5 hover:bg-orchard-50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary mt-6 w-full"
              >
                Show {visibleListings.length} results
              </button>
            </div>
          </div>
        )}

        {/* Main listing grid */}
        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="btn-secondary px-3.5 py-2 text-xs lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </button>
              <p className="text-sm text-orchard-900/70">
                Showing <strong className="text-orchard-900">{visibleListings.length}</strong>{" "}
                {visibleListings.length === 1 ? "lot" : "lots"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-orchard-200 bg-white px-3 py-2 text-xs font-semibold text-orchard-800 focus:border-orchard-500 focus:outline-none"
              >
                <option value="featured">Sort: Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest Harvest</option>
              </select>

              <div className="hidden overflow-hidden rounded-xl border border-orchard-200 bg-white sm:flex">
                <button
                  type="button"
                  onClick={() => setLayout("grid")}
                  aria-label="Grid view"
                  className={cn(
                    "p-2 transition",
                    layout === "grid"
                      ? "bg-orchard-700 text-white"
                      : "text-orchard-700 hover:bg-orchard-50"
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("list")}
                  aria-label="List view"
                  className={cn(
                    "p-2 transition",
                    layout === "list"
                      ? "bg-orchard-700 text-white"
                      : "text-orchard-700 hover:bg-orchard-50"
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {visibleListings.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No mango lots match your filters"
              description="Try widening your price range, clearing the origin state, or switching to all grades."
              actionLabel="Reset all filters"
              onAction={resetFilters}
            />
          ) : (
            <div
              className={cn(
                layout === "grid"
                  ? "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-5"
              )}
            >
              {visibleListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} layout={layout} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-sm text-orchard-700">
          Loading marketplace…
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
