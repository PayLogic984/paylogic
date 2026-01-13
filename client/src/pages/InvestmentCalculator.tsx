import { useState } from "react";
import { Layout } from "@/components/ui/Layout";
import { InputWithLabel } from "@/components/ui/InputWithLabel";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ResultCard";
import { useSaveCalculation } from "@/hooks/use-calculations";
import { useToast } from "@/hooks/use-toast";
import { PieChart as PieIcon, Save, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Results {
  futureValue: number;
  totalInvested: number;
  interestEarned: number;
  yearlyData: Array<{ year: number; balance: number; invested: number }>;
}

export default function InvestmentCalculator() {
  const [initial, setInitial] = useState("");
  const [monthly, setMonthly] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [results, setResults] = useState<Results | null>(null);

  const { toast } = useToast();
  const saveMutation = useSaveCalculation();

  const handleCalculate = () => {
    const P = parseFloat(initial) || 0;
    const PMT = parseFloat(monthly) || 0;
    const rateVal = parseFloat(rate);
    const t = parseFloat(years);

    if (isNaN(rateVal) || isNaN(t) || t <= 0) {
      toast({ 
        title: "Невалидни податоци", 
        description: "Ве молиме внесете правилни вредности.",
        variant: "destructive"
      });
      return;
    }

    const r = rateVal / 100 / 12;
    const n = t * 12;

    let futureValue;
    if (r === 0) {
      futureValue = P + (PMT * n);
    } else {
      // FV = P * (1+r)^n + PMT * [((1+r)^n - 1) / r]
      futureValue = P * Math.pow(1 + r, n) + (PMT * (Math.pow(1 + r, n) - 1)) / r;
    }
    const totalInvested = P + (PMT * n);
    const interestEarned = futureValue - totalInvested;

    // Generate yearly data for chart
    const yearlyData = [];
    for (let i = 0; i <= t; i++) {
      const months = i * 12;
      const val = P * Math.pow(1 + r, months) + (PMT * (Math.pow(1 + r, months) - 1)) / r;
      const inv = P + (PMT * months);
      yearlyData.push({
        year: i,
        balance: Math.round(val),
        invested: Math.round(inv),
      });
    }

    setResults({
      futureValue,
      totalInvested,
      interestEarned,
      yearlyData
    });
  };

  const handleSave = () => {
    if (!results) return;
    saveMutation.mutate(
      {
        type: "investment",
        inputs: { initial, monthly, rate, years },
        results: {
          futureValue: results.futureValue,
          totalInvested: results.totalInvested,
          interestEarned: results.interestEarned
        },
      },
      {
        onSuccess: () => toast({ title: "Успешно зачувано" }),
        onError: () => toast({ title: "Грешка", variant: "destructive" }),
      }
    );
  };

  return (
    <Layout title="Инвестиции">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="glass-card p-6 rounded-3xl space-y-6">
          <div className="space-y-4">
            <InputWithLabel
              id="initial"
              label="Почетен влог"
              suffix="МКД"
              isNumeric
              value={initial}
              onChange={setInitial}
            />
            <InputWithLabel
              id="monthly"
              label="Месечен прилог"
              suffix="МКД"
              isNumeric
              value={monthly}
              onChange={setMonthly}
            />
            <div className="grid grid-cols-2 gap-4">
              <InputWithLabel
                id="rate"
                label="Принос"
                suffix="%"
                isNumeric
                placeholder="7"
                value={rate}
                onChange={setRate}
              />
              <InputWithLabel
                id="years"
                label="Период"
                suffix="години"
                isNumeric
                placeholder="10"
                value={years}
                onChange={setYears}
              />
            </div>
          </div>

          <Button 
            onClick={handleCalculate}
            className="w-full btn-premium h-14 text-lg font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
          >
            <TrendingUp className="mr-2 h-5 w-5" /> Пресметај Раст
          </Button>
        </div>

        {results ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <ResultCard 
              label="Идна вредност" 
              value={`${results.futureValue.toLocaleString("mk-MK", { maximumFractionDigits: 0 })} МКД`}
              highlight
            />
            
            <div className="grid grid-cols-2 gap-4">
              <ResultCard 
                label="Вкупно уплатено" 
                value={`${results.totalInvested.toLocaleString("mk-MK", { maximumFractionDigits: 0 })}`}
                subValue="МКД"
              />
              <ResultCard 
                label="Заработена камата" 
                value={`${results.interestEarned.toLocaleString("mk-MK", { maximumFractionDigits: 0 })}`}
                subValue={`+${((results.interestEarned / results.totalInvested) * 100).toFixed(1)}%`}
              />
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={results.yearlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} tick={{fontSize: 12, fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => value.toLocaleString("mk-MK")}
                  />
                  <Area type="monotone" dataKey="balance" stroke="#2563eb" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={2} />
                  <Area type="monotone" dataKey="invested" stroke="#94a3b8" fill="none" strokeDasharray="5 5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <Button variant="outline" onClick={handleSave} disabled={saveMutation.isPending} className="w-full h-12 rounded-xl">
              <Save className="mr-2 h-4 w-4" /> Зачувај
            </Button>
          </div>
        ) : (
          <div className="hidden lg:flex flex-col items-center justify-center bg-slate-100/50 rounded-3xl border border-dashed border-slate-300 text-slate-400">
            <PieIcon className="w-16 h-16 mb-4 opacity-20" />
            <p>Пресметајте го вашиот иден принос</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
