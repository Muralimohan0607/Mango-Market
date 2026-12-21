import { cn } from "@/lib/utils";

type Tone = "green" | "yellow" | "red" | "blue" | "slate" | "outline";

const TONE_MAP: Record<Tone, string> = {
  green: "bg-orchard-100 text-orchard-800 border-orchard-200",
  yellow: "bg-mango-100 text-mango-800 border-mango-300",
  red: "bg-red-50 text-red-700 border-red-200",
  blue: "bg-sky-50 text-sky-700 border-sky-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  outline: "bg-white text-orchard-800 border-orchard-200",
};

export function Badge({
  children,
  tone = "green",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
