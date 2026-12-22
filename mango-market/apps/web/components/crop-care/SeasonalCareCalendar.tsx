"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Check, CheckCircle2, Circle, ShoppingCart } from "lucide-react";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { useStore } from "@/lib/store";
import { cn, formatINR } from "@/lib/utils";

interface OrchardTask {
  id: string;
  monthRange: string;
  stage: string;
  title: string;
  guidance: string;
  organicTip: string;
  liquidId?: string;
}

const SEASONAL_OFFSET: Record<string, string> = {
  Maharashtra: "Coastal early season (harvest Mar–May)",
  Gujarat: "Early-mid season (harvest Apr–Jun)",
  "Andhra Pradesh": "Early-mid season (harvest Mar–Jun)",
  Karnataka: "Early-mid season (harvest Apr–Jun)",
  "Tamil Nadu": "Early southern season (harvest Mar–May)",
  Telangana: "Mid season (harvest Apr–Jun)",
  "Uttar Pradesh": "Northern late season (harvest May–Jul)",
};

function buildCalendar(variety: string): OrchardTask[] {
  const isNorth = variety === "Dashehari" || variety === "Langra";
  return [
    {
      id: "task-pruning",
      monthRange: isNorth ? "Jul – Aug" : "Jun – Jul",
      stage: "Post-Harvest Recovery",
      title: "Light canopy pruning & dead-twig removal",
      guidance:
        "Remove crowded inner shoots, crossing branches, and any dried dieback twigs 15 cm below brown streaking to open morning sunlight.",
      organicTip: "Seal big pruning cuts with Trichoderma + vermicompost paste.",
      liquidId: "liq-trichoshield",
    },
    {
      id: "task-soil",
      monthRange: isNorth ? "Aug – Sep" : "Jul – Aug",
      stage: "Monsoon Soil Building",
      title: "Organic basin enrichment & microbial drench",
      guidance:
        "Clear weeds around the canopy drip ring, apply well-rotted FYM/compost, and drench moist soil to revive active feeder roots.",
      organicTip: "Pour Jeevamrutham living microbial drench after light monsoon rain.",
      liquidId: "liq-jeevamrutham",
    },
    {
      id: "task-monsoon-shield",
      monthRange: isNorth ? "Aug – Oct" : "Jul – Sep",
      stage: "Monsoon Fungal Shield",
      title: "Red rust, anthracnose & canker prevention",
      guidance:
        "Protect mature foliage during humid monsoon breaks so inoculum does not carry into next year's flowering panicles.",
      organicTip: "Spray Pseudomonas fluorescens or CopperFlow with bio-spreader after rainstorms.",
      liquidId: "liq-copperflow",
    },
    {
      id: "task-bud-prep",
      monthRange: isNorth ? "Nov – Dec" : "Oct – Nov",
      stage: "Pre-Flowering Vigor",
      title: "Stop heavy irrigation & boost potassium immunity",
      guidance:
        "Give a controlled dry rest before flower bud differentiation, and remove any compact malformed vegetative bunches.",
      organicTip: "Apply SeaGold seaweed bio-tonic or Panchagavya spray for strong buds.",
      liquidId: "liq-panchagavya",
    },
    {
      id: "task-panicle",
      monthRange: isNorth ? "Jan – Feb" : "Dec – Jan",
      stage: "Panicle Emergence",
      title: "Watch early for Powdery Mildew & hoppers",
      guidance:
        "Inspect emerging 8–10 cm panicles twice weekly on cool misty mornings. Avoid harsh sprays during peak midday bee activity.",
      organicTip: "Use Kalisol bio-sulphur or Sour Buttermilk + Hing spray early morning.",
      liquidId: "liq-kalisol",
    },
    {
      id: "task-bloom-pest",
      monthRange: isNorth ? "Feb – Mar" : "Jan – Feb",
      stage: "Full Bloom & Fruit Set",
      title: "Gentle hopper, mealybug & sooty mould control",
      guidance:
        "Keep trunk sticky bands active and protect tender fruitlets from honeydew build-up before pea-size stage.",
      organicTip: "Apply NeemShield 10,000 ppm or Dashparni Ark at dusk.",
      liquidId: "liq-neemshield",
    },
    {
      id: "task-fruit-dev",
      monthRange: isNorth ? "Apr – May" : "Feb – Apr",
      stage: "Marble to Sizing Stage",
      title: "Skin strength & anthracnose protection",
      guidance:
        "Prevent latent fruit spots and keep uniform soil moisture to reduce premature mango drop during summer heat.",
      organicTip: "Foliar boost with SeaGold seaweed + amino liquid or AzoxyPro if rain threatens.",
      liquidId: "liq-seagold",
    },
    {
      id: "task-preharvest",
      monthRange: isNorth ? "May – Jul" : "Mar – May",
      stage: "Pre-Harvest & Picking",
      title: "Respect PHI days & harvest with 1.5 cm stalk",
      guidance:
        "Stop chemical sprays 14–15 days prior to harvest. Harvest into shaded crates with stalks intact to reduce sap burn and stem-end rot.",
      organicTip: "Use only zero-PHI organic options like Pseudomonas or Panchagavya near harvest.",
      liquidId: "liq-pseudoguard",
    },
  ];
}

const STORAGE_KEY = "mango-market-care-calendar-v1";

export function SeasonalCareCalendar() {
  const { treatmentLiquids, treatmentCart, addTreatmentToCart } = useStore();
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";
  const [variety, setVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [state, setState] = useState<string>(INDIAN_STATES[0]);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setDoneMap(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTask = (taskKey: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [taskKey]: !prev[taskKey] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const tasks = useMemo(() => buildCalendar(variety), [variety]);
  const keyPrefix = `${state}-${variety}-`;
  const completedCount = tasks.filter((t) => doneMap[keyPrefix + t.id]).length;
  const pct = Math.round((completedCount / tasks.length) * 100);

  return (
    <div dir={meta.dir} className="space-y-6">
      <ReadInLanguageBar
        compact
        title={pack.features.calendar.title}
        nativeText={locale === "en" ? undefined : pack.features.calendar.description}
        readText={`Seasonal spray and care plan for ${variety} in ${state}. Completed ${completedCount} of ${tasks.length} tasks. ${tasks
          .slice(0, 4)
          .map((t) => `${t.monthRange}: ${t.title} — ${t.guidance}`)
          .join(" ")}`}
      />

      <div className="card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-end">
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cal-variety" className="label">
              {isKn ? "ಮಾವಿನ ತಳಿ" : "Mango Variety"}
            </label>
            <select
              id="cal-variety"
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              className="input"
            >
              {MANGO_VARIETIES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cal-state" className="label">
              {isKn ? "ಬೆಳೆಯುವ ರಾಜ್ಯ" : "Growing State"}
            </label>
            <select
              id="cal-state"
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
        </div>

        <div className="min-w-[230px] rounded-2xl bg-orchard-50 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-orchard-900">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-orchard-700" />
              Season Progress
            </span>
            <span className="tabular-nums">
              {completedCount} / {tasks.length} done
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-orchard-700 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-orchard-900/65">
            {SEASONAL_OFFSET[state] ?? "Regional orchard schedule"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {tasks.map((task) => {
          const isDone = Boolean(doneMap[keyPrefix + task.id]);
          const liquid = task.liquidId
            ? treatmentLiquids.find((p) => p.id === task.liquidId)
            : undefined;
          const inCart = liquid
            ? treatmentCart.find((c) => c.productId === liquid.id)?.quantity ?? 0
            : 0;

          return (
            <article
              key={task.id}
              className={cn(
                "flex flex-col rounded-2xl border p-5 transition",
                isDone
                  ? "border-orchard-300 bg-orchard-50/60"
                  : "border-orchard-200/80 bg-white hover:shadow-soft"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-mango-800">{task.monthRange}</p>
                  <p className="text-orchard-900/60">{task.stage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleTask(keyPrefix + task.id)}
                  aria-label={isDone ? `Mark ${task.title} not done` : `Mark ${task.title} done`}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition",
                    isDone
                      ? "bg-orchard-700 text-white"
                      : "border border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                  )}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5 text-orchard-500" />
                      Mark Done
                    </>
                  )}
                </button>
              </div>

              <h3
                className={cn(
                  "mt-2 font-display text-lg font-extrabold text-orchard-950",
                  isDone && "line-through opacity-75"
                )}
              >
                {task.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-orchard-900/75">{task.guidance}</p>
              <p className="mt-2.5 text-xs font-medium text-orchard-800">
                Organic tip: {task.organicTip}
              </p>

              {liquid && (
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-orchard-100 pt-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-orchard-950">{liquid.name}</p>
                    <p className="text-[11px] text-orchard-900/55 tabular-nums">
                      {formatINR(liquid.pricePerUnit)} · {liquid.dosageMlPerLitre} ml/L
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addTreatmentToCart(liquid.id, 1)}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-mango-400 px-3 text-[11px] font-extrabold text-orchard-950 transition hover:bg-mango-300"
                  >
                    {inCart > 0 ? (
                      <>
                        <Check className="h-3 w-3" /> In Cart ({inCart})
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-3 w-3" /> Add
                      </>
                    )}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
