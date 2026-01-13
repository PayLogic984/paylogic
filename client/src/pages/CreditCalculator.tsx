import { useState, useMemo } from "react";
import { Layout } from "@/components/ui/Layout";
import { InputWithLabel } from "@/components/ui/InputWithLabel";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ResultCard";
import { useSaveCalculation } from "@/hooks/use-calculations";
import { useToast } from "@/hooks/use-toast";
import { Calculator, Save, Table as TableIcon, ChevronDown, ChevronUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Results {
  monthlyPayment: number;
  totalInterest: number;
  totalAmount: number;
  amortizationTable: Array<{
    month: number;
    payment: number;
    principal: number;
    interest: number;
    remaining: number;
  }>;
}

export default function CreditCalculator() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  const [currency, setCurrency] = useState("МКД");
  const [promoRate, setPromoRate] = useState("");
  const [promoTerm, setPromoTerm] = useState("");
  const [gracePeriod, setGracePeriod] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [showTable, setShowTable] = useState(false);

  const [showPromo, setShowPromo] = useState(false);
  const [showGrace, setShowGrace] = useState(false);

  const { toast } = useToast();
  const saveMutation = useSaveCalculation();

  const handleCalculate = () => {
    const P = parseFloat(amount);
    const n = parseFloat(term);
    const standardRateVal = parseFloat(rate);
    const promoRateVal = showPromo ? (parseFloat(promoRate) || 0) : standardRateVal;
    const promoMonths = showPromo ? (parseFloat(promoTerm) || 0) : 0;
    const graceMonths = showGrace ? (parseFloat(gracePeriod) || 0) : 0;

    if (isNaN(P) || isNaN(standardRateVal) || isNaN(n) || P <= 0 || n <= 0) {
      toast({ 
        title: "Невалидни податоци", 
        description: "Ве молиме внесете правилни вредности за сите полиња.",
        variant: "destructive"
      });
      return;
    }

    const amortizationTable = [];
    let remaining = P;
    let totalInterest = 0;
    let totalPaid = 0;
    let promoPayment = 0;
    let postPromoPayment = 0;
    let graceInterest = 0;

    for (let i = 1; i <= n; i++) {
      let currentRate = standardRateVal;
      let isPromo = i <= promoMonths;
      let isGrace = i <= graceMonths;

      if (isPromo) {
        currentRate = promoRateVal;
      }

      const r = currentRate / 100 / 12;
      let monthlyPayment = 0;

      if (isGrace) {
        monthlyPayment = remaining * r;
        const interest = monthlyPayment;
        const principal = 0;
        totalInterest += interest;
        totalPaid += monthlyPayment;
        graceInterest = interest; // Last grace interest
        
        amortizationTable.push({
          month: i,
          payment: monthlyPayment,
          principal,
          interest,
          remaining,
        });
      } else {
        const remainingTerm = n - i + 1;
        
        if (r === 0) {
          monthlyPayment = remaining / remainingTerm;
        } else {
          monthlyPayment = (remaining * r * Math.pow(1 + r, remainingTerm)) / (Math.pow(1 + r, remainingTerm) - 1);
        }

        const interest = remaining * r;
        const principal = monthlyPayment - interest;
        remaining -= principal;
        totalInterest += interest;
        totalPaid += monthlyPayment;

        amortizationTable.push({
          month: i,
          payment: monthlyPayment,
          principal,
          interest,
          remaining: Math.max(0, remaining),
        });
      }

      if (i === (graceMonths + 1) && i <= promoMonths) {
        promoPayment = monthlyPayment;
      } else if (i === (promoMonths + 1) || (i === 1 && !isPromo)) {
        postPromoPayment = monthlyPayment;
      }
    }

    // Adjust if grace period matches promo period or other edge cases
    if (promoPayment === 0 && promoMonths > 0) promoPayment = amortizationTable[promoMonths-1]?.payment || 0;
    if (postPromoPayment === 0) postPromoPayment = amortizationTable[n-1]?.payment || 0;

    setResults({
      monthlyPayment: promoMonths > 0 ? promoPayment : postPromoPayment,
      totalInterest,
      totalAmount: totalPaid,
      amortizationTable,
      extraResults: {
        graceInterest: showGrace ? graceInterest : 0,
        postPromoPayment: promoMonths > 0 ? postPromoPayment : 0,
        isGrace: showGrace
      }
    } as any);
  };

  const handleSave = () => {
    if (!results) return;
    saveMutation.mutate(
      {
        type: "credit",
        currency,
        inputs: { amount, rate, term },
        results: {
          monthlyPayment: results.monthlyPayment,
          totalInterest: results.totalInterest,
          totalAmount: results.totalAmount,
        } as any,
      },
      {
        onSuccess: () => {
          toast({ title: "Успешно зачувано", description: "Калкулацијата е додадена во историја." });
        },
        onError: () => {
          toast({ title: "Грешка", description: "Не можевме да ја зачуваме калкулацијата.", variant: "destructive" });
        },
      }
    );
  };

  const chartData = useMemo(() => {
    if (!results) return [];
    const principal = parseFloat(amount) || 0;
    const interest = results.totalInterest || 0;
    const total = principal + interest;
    
    return [
      { 
        name: "Главница", 
        value: principal,
        percentage: total > 0 ? Math.round((principal / total) * 100) : 0
      },
      { 
        name: "Камата", 
        value: interest,
        percentage: total > 0 ? Math.round((interest / total) * 100) : 0
      },
    ];
  }, [results, amount]);

  const COLORS = ["#3b82f6", "#93c5fd"];

  const formatCurrency = (val: number) => {
    return `${val.toLocaleString("mk-MK", { maximumFractionDigits: 2 })} ${currency}`;
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="black" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-[10px] font-bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Layout title="Кредити">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="glass-card p-6 rounded-3xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600 ml-1">Валута</label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="w-full h-12 rounded-xl border-slate-200">
                  <SelectValue placeholder="Изберете валута" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="МКД">МКД (Македонски Денар)</SelectItem>
                  <SelectItem value="ЕУР">ЕУР (Евро)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <InputWithLabel
              id="amount"
              label="Износ на кредит"
              suffix={currency}
              isNumeric
              placeholder="100000"
              value={amount}
              onChange={setAmount}
            />
            <InputWithLabel
              id="rate"
              label="Каматна стапка (годишна)"
              suffix="%"
              isNumeric
              placeholder="5.5"
              value={rate}
              onChange={setRate}
            />
            <InputWithLabel
              id="term"
              label="Рок на отплата"
              suffix="месеци"
              isNumeric
              placeholder="60"
              value={term}
              onChange={setTerm}
            />

            <div className="h-px bg-slate-100 my-4" />
            
            <div className="space-y-4">
              <Button
                variant="ghost"
                className="w-full flex justify-between items-center text-slate-600 hover:text-blue-600 px-2"
                onClick={() => setShowPromo(!showPromo)}
              >
                <span className="font-semibold uppercase tracking-wider text-xs">Промотивен период</span>
                {showPromo ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>

              {showPromo && (
                <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-200">
                  <InputWithLabel
                    id="promoRate"
                    label="Промотивна камата"
                    suffix="%"
                    isNumeric
                    placeholder="3.5"
                    value={promoRate}
                    onChange={setPromoRate}
                  />
                  <InputWithLabel
                    id="promoTerm"
                    label="Промотивен рок"
                    suffix="месеци"
                    isNumeric
                    placeholder="24"
                    value={promoTerm}
                    onChange={setPromoTerm}
                  />
                </div>
              )}

              <Button
                variant="ghost"
                className="w-full flex justify-between items-center text-slate-600 hover:text-blue-600 px-2"
                onClick={() => setShowGrace(!showGrace)}
              >
                <span className="font-semibold uppercase tracking-wider text-xs">Грејс период</span>
                {showGrace ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>

              {showGrace && (
                <div className="animate-in slide-in-from-top-2 duration-200">
                  <InputWithLabel
                    id="gracePeriod"
                    label="Грејс период (месеци)"
                    suffix="месеци"
                    isNumeric
                    placeholder="6"
                    value={gracePeriod}
                    onChange={setGracePeriod}
                  />
                </div>
              )}
            </div>
          </div>

          <Button 
            onClick={handleCalculate}
            className="w-full btn-premium h-14 text-lg font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Calculator className="mr-2 h-5 w-5" /> Пресметај
          </Button>
        </div>

        {results ? (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="grid grid-cols-1 gap-4">
              {(results as any).extraResults?.isGrace && (
                <ResultCard 
                  label="Камата во грејс период" 
                  value={formatCurrency((results as any).extraResults.graceInterest)}
                  variant="amber"
                />
              )}
              
              <ResultCard 
                label={showPromo ? "Месечна рата во промотивен период" : "Месечна рата"} 
                value={formatCurrency(results.monthlyPayment)}
                highlight
              />

              {showPromo && (results as any).extraResults?.postPromoPayment > 0 && (
                <ResultCard 
                  label="Месечна рата после промотивен период" 
                  value={formatCurrency((results as any).extraResults.postPromoPayment)}
                  variant="emerald"
                />
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <ResultCard 
                  label="Вкупно камата" 
                  value={formatCurrency(results.totalInterest)}
                />
                <ResultCard 
                  label="Вкупно за враќање" 
                  value={formatCurrency(results.totalAmount)}
                />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-slate-500">Структура на трошоци</h3>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      labelLine={false}
                      label={renderCustomizedLabel}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number, name: string, props: any) => [
                        `${formatCurrency(value)} (${props.payload.percentage}%)`, 
                        name
                      ]} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 text-xs font-medium mt-2">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Главница</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-300"></div> Камата</div>
              </div>
            </div>

            <Button 
              variant="ghost" 
              className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => setShowTable(!showTable)}
            >
              {showTable ? <ChevronUp className="mr-2" /> : <ChevronDown className="mr-2" />}
              {showTable ? "Сокриј амортизационен план" : "Види амортизационен план"}
            </Button>

            {showTable && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-in slide-in-from-top-4 duration-300">
                <div className="overflow-x-auto max-h-96">
                  <Table>
                    <TableHeader className="bg-slate-50 sticky top-0">
                      <TableRow>
                        <TableHead className="w-16">Месец</TableHead>
                        <TableHead>Рата</TableHead>
                        <TableHead>Главница</TableHead>
                        <TableHead>Камата</TableHead>
                        <TableHead>Преостанат долг</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.amortizationTable.map((row) => (
                        <TableRow key={row.month}>
                          <TableCell className="font-medium">{row.month.toLocaleString('mk-MK')}</TableCell>
                          <TableCell>{Math.round(row.payment).toLocaleString('mk-MK')}</TableCell>
                          <TableCell>{Math.round(row.principal).toLocaleString('mk-MK')}</TableCell>
                          <TableCell>{Math.round(row.interest).toLocaleString('mk-MK')}</TableCell>
                          <TableCell className="font-medium">{Math.round(row.remaining).toLocaleString('mk-MK')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <Button 
              variant="outline"
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="w-full h-12 rounded-xl"
            >
              <Save className="mr-2 h-4 w-4" /> 
              {saveMutation.isPending ? "Зачувување..." : "Зачувај калкулација"}
            </Button>
          </div>
        ) : (
          <div className="hidden lg:flex flex-col items-center justify-center text-center p-12 bg-slate-100/50 rounded-3xl border border-dashed border-slate-300 text-slate-400">
            <Calculator className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">Внесете податоци за да видите резултат</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
