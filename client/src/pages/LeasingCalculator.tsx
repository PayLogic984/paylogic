import { useState } from "react";
import { Layout } from "@/components/ui/Layout";
import { InputWithLabel } from "@/components/ui/InputWithLabel";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ResultCard";
import { useSaveCalculation } from "@/hooks/use-calculations";
import { useToast } from "@/hooks/use-toast";
import { Car, Save } from "lucide-react";

interface Results {
  monthlyPayment: number;
  totalCost: number;
  downPaymentAmount: number;
  residualAmount: number;
}

export default function LeasingCalculator() {
  const [price, setPrice] = useState("");
  const [downPaymentPercent, setDownPaymentPercent] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  const [residualPercent, setResidualPercent] = useState("");
  
  const [results, setResults] = useState<Results | null>(null);

  const { toast } = useToast();
  const saveMutation = useSaveCalculation();

  const handleCalculate = () => {
    const P = parseFloat(price);
    const dpPct = (parseFloat(downPaymentPercent) || 0) / 100;
    const resPct = (parseFloat(residualPercent) || 0) / 100;
    const rateVal = parseFloat(rate);
    const n = parseFloat(term);

    if (isNaN(P) || isNaN(rateVal) || isNaN(n) || P <= 0 || n <= 0) {
      toast({ 
        title: "Невалидни податоци", 
        description: "Ве молиме внесете правилни вредности.",
        variant: "destructive"
      });
      return;
    }

    const r = rateVal / 100 / 12;
    const downPaymentAmount = P * dpPct;
    const residualAmount = P * resPct;
    const financedAmount = P - downPaymentAmount;

    let monthlyPayment;
    if (r === 0) {
      monthlyPayment = (financedAmount - residualAmount) / n;
    } else {
      // Part 1: Amortize (Financed - Residual)
      const part1 = ((financedAmount - residualAmount) * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      // Part 2: Interest on the residual value
      const part2 = residualAmount * r;
      monthlyPayment = part1 + part2;
    }
    const totalCost = (monthlyPayment * n) + downPaymentAmount + residualAmount;

    setResults({
      monthlyPayment,
      totalCost,
      downPaymentAmount,
      residualAmount
    });
  };

  const handleSave = () => {
    if (!results) return;
    saveMutation.mutate(
      {
        type: "leasing",
        inputs: { price, downPaymentPercent, rate, term, residualPercent },
        results: results as any,
      },
      {
        onSuccess: () => toast({ title: "Успешно зачувано" }),
        onError: () => toast({ title: "Грешка", variant: "destructive" }),
      }
    );
  };

  return (
    <Layout title="Лизинг">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 rounded-3xl space-y-6">
          <InputWithLabel
            id="price"
            label="Цена на возило"
            suffix="ЕУР"
            isNumeric
            value={price}
            onChange={setPrice}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <InputWithLabel
              id="downPayment"
              label="Учество"
              suffix="%"
              isNumeric
              placeholder="20"
              value={downPaymentPercent}
              onChange={setDownPaymentPercent}
            />
            <InputWithLabel
              id="residual"
              label="Остаток"
              suffix="%"
              isNumeric
              placeholder="10"
              value={residualPercent}
              onChange={setResidualPercent}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputWithLabel
              id="rate"
              label="Камата"
              suffix="%"
              isNumeric
              placeholder="6"
              value={rate}
              onChange={setRate}
            />
            <InputWithLabel
              id="term"
              label="Рок"
              suffix="месеци"
              isNumeric
              placeholder="60"
              value={term}
              onChange={setTerm}
            />
          </div>

          <Button 
            onClick={handleCalculate}
            className="w-full btn-premium h-14 text-lg font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Car className="mr-2 h-5 w-5" /> Пресметај Рата
          </Button>
        </div>

        {results ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <ResultCard 
              label="Месечна рата" 
              value={`${results.monthlyPayment.toLocaleString("mk-MK", { maximumFractionDigits: 0 })} ЕУР`}
              highlight
            />

            <div className="grid grid-cols-2 gap-4">
              <ResultCard 
                label="Почетно учество" 
                value={`${results.downPaymentAmount.toLocaleString("mk-MK", { maximumFractionDigits: 0 })}`}
                subValue="ЕУР"
              />
              <ResultCard 
                label="Остаток вредност" 
                value={`${results.residualAmount.toLocaleString("mk-MK", { maximumFractionDigits: 0 })}`}
                subValue="ЕУР"
              />
            </div>
            
            <ResultCard 
              label="Вкупен трошок (вкл. остаток)" 
              value={`${results.totalCost.toLocaleString("mk-MK", { maximumFractionDigits: 0 })} ЕУР`}
            />

            <Button variant="outline" onClick={handleSave} disabled={saveMutation.isPending} className="w-full h-12 rounded-xl">
              <Save className="mr-2 h-4 w-4" /> Зачувај калкулација
            </Button>
          </div>
        ) : (
          <div className="hidden lg:flex flex-col items-center justify-center bg-slate-100/50 rounded-3xl border border-dashed border-slate-300 text-slate-400">
            <Car className="w-16 h-16 mb-4 opacity-20" />
            <p>Пресметајте лизинг за вашето ново возило</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
