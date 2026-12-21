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
        "card flex items-start justify-between gap-4 p-5",
        tone === "green" && "border-orchard-100",
        tone === "yellow" && "border-mango-200 bg-gradient-to-br from-white to-mango-50/60"
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-orchard-900/55">{label}</p>
        <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-orchard-900 sm:text-3xl">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-orchard-900/60">{hint}</p>}
      </div>
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
          tone === "yellow"
            ? "bg-mango-100 text-mango-700"
            : "bg-orchard-100 text-orchard-700"
        )}
      >
        {icon}
      </div>
    </div>
  );
}
