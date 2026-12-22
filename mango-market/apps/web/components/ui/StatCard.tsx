import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "green",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  tone?: "green" | "yellow" | "white";
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-card",
        tone === "yellow"
          ? "border-mango-300/80 bg-gradient-to-br from-mango-50 via-white to-saffron-50/70"
          : tone === "white"
          ? "border-mango-200/70 bg-white"
          : "border-orchard-200/60 bg-gradient-to-br from-white via-white to-orchard-50/55"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-orchard-900/60">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-orchard-950 tabular-nums sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs text-orchard-900/60">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition duration-200 group-hover:scale-105",
            tone === "yellow"
              ? "bg-gradient-to-br from-mango-400 to-saffron-500 text-orchard-950 shadow-sm"
              : "bg-orchard-100 text-orchard-800"
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
