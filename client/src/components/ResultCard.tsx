import { cn } from "@/lib/utils";

interface ResultCardProps {
  label: string;
  value: string;
  subValue?: string;
  highlight?: boolean;
  variant?: "primary" | "emerald" | "amber" | "default";
}

export function ResultCard({ 
  label, 
  value, 
  subValue, 
  highlight = false,
  variant = "default"
}: ResultCardProps) {
  const variants = {
    primary: "bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-600/20",
    emerald: "bg-emerald-600 text-white border-emerald-500 shadow-xl shadow-emerald-600/20",
    amber: "bg-amber-500 text-white border-amber-400 shadow-xl shadow-amber-500/20",
    default: "bg-white text-slate-900 border-slate-100 shadow-sm"
  };

  const currentVariant = highlight ? variants.primary : variants[variant];
  const isColored = highlight || variant !== "default";

  return (
    <div
      className={cn(
        "p-6 rounded-2xl border transition-all duration-300",
        currentVariant
      )}
    >
      <div className={cn("text-sm mb-1 opacity-80", isColored ? "text-white/80" : "text-slate-500")}>
        {label}
      </div>
      <div className={cn(
        "font-bold font-display tracking-tight break-words",
        label.includes("Вкупно") ? "text-xl" : "text-3xl"
      )}>
        {value}
      </div>
      {subValue && (
        <div className={cn("mt-2 text-sm font-medium", isColored ? "text-white/70" : "text-green-600")}>
          {subValue}
        </div>
      )}
    </div>
  );
}
