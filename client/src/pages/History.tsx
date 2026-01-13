import { Layout } from "@/components/ui/Layout";
import { useCalculations } from "@/hooks/use-calculations";
import { format } from "date-fns";
import { Calculator, TrendingUp, RefreshCcw, Car, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TYPE_CONFIG = {
  credit: { label: "Кредити", icon: Calculator, color: "text-blue-600", bg: "bg-blue-50" },
  investment: { label: "Инвестиции", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50" },
  refinance: { label: "Рефинансирање", icon: RefreshCcw, color: "text-amber-600", bg: "bg-amber-50" },
  leasing: { label: "Лизинг", icon: Car, color: "text-purple-600", bg: "bg-purple-50" },
};

export default function History() {
  const { data: calculations, isLoading } = useCalculations();

  return (
    <Layout title="Историја">
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : calculations?.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <p>Немате зачувано пресметки</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {calculations?.map((calc) => {
            // Safe access to config with fallback
            const config = TYPE_CONFIG[calc.type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.credit;
            
            // Format input summary
            let summary = "";
            let resultDisplay = "";
            const inp = calc.inputs as any;
            const res = calc.results as any;

            if (calc.type === 'credit') {
              const cur = calc.currency || "МКД";
              summary = `${inp.amount} ${cur} • ${inp.term} мес.`;
              resultDisplay = `${Math.round(res.monthlyPayment).toLocaleString()} ${cur} / мес.`;
            } else if (calc.type === 'investment') {
              summary = `${inp.initial} + ${inp.monthly}/мес`;
              resultDisplay = `${Math.round(res.futureValue).toLocaleString()} МКД`;
            } else if (calc.type === 'leasing') {
              summary = `${inp.price} ЕУР • ${inp.rate}%`;
              resultDisplay = `${Math.round(res.monthlyPayment).toLocaleString()} ЕУР / мес.`;
            } else if (calc.type === 'refinance') {
              summary = `Заштеда`;
              resultDisplay = `${Math.round(res.monthlySavings).toLocaleString()} МКД / мес.`;
            }

            return (
              <div 
                key={calc.id} 
                className="group bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", config.bg, config.color)}>
                    <config.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{config.label}</div>
                    <div className="text-sm text-slate-500">{summary}</div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold font-display text-slate-900">{resultDisplay}</div>
                  <div className="text-xs text-slate-400">
                    {calc.createdAt ? format(new Date(calc.createdAt), "dd.MM.yyyy") : "Зачувано"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
