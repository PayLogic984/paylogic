import { useState, useMemo } from "react";
import { Layout } from "@/components/ui/Layout";
import { InputWithLabel } from "@/components/ui/InputWithLabel";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Trash2, CreditCard, Wallet, Plus, Calculator as CalcIcon, TrendingDown, Info, ChevronUp, ChevronDown, Table as TableIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AffordabilityCalculator() {
  const [currency, setCurrency] = useState("ЕУР");
  const [primaryIncome, setPrimaryIncome] = useState("");
  const [coApplicants, setCoApplicants] = useState<string[]>([]);
  
  // Existing Obligations
  const [loanPayments, setLoanPayments] = useState<string[]>(["", "", ""]);
  const [creditCards, setCreditCards] = useState<string[]>([""]);
  const [overdrafts, setOverdrafts] = useState<string[]>([""]);

  // Regulatory & Params
  const [creditType, setCreditType] = useState("other");
  const [propertyValue, setPropertyValue] = useState("");
  const [interestRate, setInterestRate] = useState("4.5");
  const [fixedRatePeriod, setFixedRatePeriod] = useState("0");
  const [variableRate, setVariableRate] = useState("5.5");
  const [termMonths, setTermMonths] = useState("360");
  const [customDownPayment, setCustomDownPayment] = useState("");

  const [showAmortization, setShowAmortization] = useState(false);
  
  const { toast } = useToast();

  const totalHouseholdIncome = useMemo(() => {
    const primary = parseFloat(primaryIncome) || 0;
    const co = coApplicants.reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
    return primary + co;
  }, [primaryIncome, coApplicants]);

  const totalLoanPayments = useMemo(() => 
    loanPayments.reduce((sum, val) => sum + (parseFloat(val) || 0), 0), [loanPayments]);

  const totalCardPayments = useMemo(() => 
    creditCards.reduce((sum, val) => sum + ((parseFloat(val) || 0) * 0.03), 0), [creditCards]);

  const totalOverdraftCosts = useMemo(() => 
    overdrafts.reduce((sum, val) => sum + ((parseFloat(val) || 0) * 0.12 / 12), 0), [overdrafts]);

  const totalExistingObligations = totalLoanPayments + totalCardPayments + totalOverdraftCosts;

  // DSTI Calculation
  const dstiLimit = useMemo(() => {
    if (creditType === "first-home") {
      return currency === "МКД" ? 0.55 : 0.50;
    }
    return currency === "МКД" ? 0.50 : 0.45;
  }, [creditType, currency]);

  const maxNewInstallment = (totalHouseholdIncome * dstiLimit) - totalExistingObligations;

  // LTV Calculation
  const ltvLimit = creditType === "first-home" ? 0.90 : 0.75;
  const maxLoanByLTV = (parseFloat(propertyValue) || 0) * ltvLimit;

  // Calculation helpers
  const calculateInstallment = (p: number, rate: number, months: number) => {
    if (p <= 0 || rate <= 0 || months <= 0) return 0;
    const r = rate / 100 / 12;
    // Round UP the installment to ensure we don't underestimate the payment
    return Math.ceil((p * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
  };

  const calculateMaxLoanByCapacity = (installment: number, rate: number, months: number) => {
    if (installment <= 0 || rate <= 0 || months <= 0) return 0;
    const r = rate / 100 / 12;
    // Precisely solve for P: Installment = P * r * (1+r)^n / ((1+r)^n - 1)
    return installment * (Math.pow(1 + r, months) - 1) / (r * Math.pow(1 + r, months));
  };

  const calculateRequiredDownPayment = (propVal: number, maxLoan: number) => {
    // If we have a max loan from capacity, the required down payment is what's left
    // We add a 1% safety margin to the required down payment to ensure capacity is met even with rounding
    const rawDownpayment = propVal - maxLoan;
    return Math.max(0, Math.ceil(rawDownpayment * 1.01));
  };

  const fixedMonths = parseInt(fixedRatePeriod) || 0;
  const totalMonths = parseInt(termMonths) || 360;
  const fixedRateNum = parseFloat(interestRate) || 4.5;
  const variableRateNum = parseFloat(variableRate) || 5.5;

  const maxLoanByCapacity = calculateMaxLoanByCapacity(maxNewInstallment, fixedRateNum, totalMonths);
  // Remove maxLoanByCapacity constraint from the primary loan calculation
  // We want to calculate based on Property Value and LTV, and then show if it exceeds capacity
  const finalLoanAmount = Math.max(0, (parseFloat(propertyValue) || 0) * ltvLimit);
  const finalDownPayment = Math.max(0, (parseFloat(propertyValue) || 0) - finalLoanAmount);
  
  // Custom down payment can override if the user wants to pay more upfront
  const userDownPayment = parseFloat(customDownPayment) || 0;
  const actualDownPayment = Math.max(finalDownPayment, userDownPayment);
  const actualLoanAmount = Math.max(0, (parseFloat(propertyValue) || 0) - actualDownPayment);

  // Calculate required down payment specifically for capacity
  // Ensure it's slightly higher to account for rounding errors in installment calculation
  const requiredDownPaymentForCapacity = calculateRequiredDownPayment(parseFloat(propertyValue) || 0, maxLoanByCapacity);

  const initialMonthlyInstallment = calculateInstallment(actualLoanAmount, fixedRateNum, totalMonths);

  const isOverCapacity = Math.round(initialMonthlyInstallment) > Math.round(maxNewInstallment);
  
  // Fix: Include loan payments in consolidatable debt check
  const hasConsolidatableDebt = totalLoanPayments > 0 || totalCardPayments > 0 || totalOverdraftCosts > 0;

  // Amortization Table & Detailed Calc
  const amortizationData = useMemo(() => {
    if (actualLoanAmount <= 0) return { table: [], maxInstallment: 0 };
    
    const table = [];
    let remaining = actualLoanAmount;
    let currentInstallment = calculateInstallment(actualLoanAmount, fixedRateNum, totalMonths);
    let maxInst = currentInstallment;

    for (let i = 1; i <= totalMonths; i++) {
      const currentRate = i <= fixedMonths ? fixedRateNum : variableRateNum;
      const r = currentRate / 100 / 12;
      
      // If we just exited the fixed period, recalculate the installment for the remaining term
      if (i === fixedMonths + 1 && i <= totalMonths) {
        currentInstallment = calculateInstallment(remaining, variableRateNum, totalMonths - fixedMonths);
        maxInst = Math.max(maxInst, currentInstallment);
      }

      const interest = remaining * r;
      const principal = currentInstallment - interest;
      remaining -= principal;

      if (showAmortization) {
        table.push({
          month: i,
          payment: currentInstallment,
          interest,
          principal,
          remaining: Math.max(0, remaining)
        });
      }
      
      if (remaining <= 0) break;
    }
    return { table, maxInstallment: maxInst };
  }, [actualLoanAmount, fixedMonths, totalMonths, fixedRateNum, variableRateNum, showAmortization]);

  const finalMaxMonthlyInstallment = amortizationData.maxInstallment;
  // Use a small epsilon for float comparison safety
  const finalIsOverCapacity = Math.round(finalMaxMonthlyInstallment) > Math.round(maxNewInstallment) + 0.01;

  return (
    <Layout title="Кредитна способност">
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <Select value={creditType} onValueChange={setCreditType}>
            <SelectTrigger className="w-full md:w-80 h-10 rounded-xl border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="other">Купување на втор или нареден имот</SelectItem>
              <SelectItem value="first-home">Прв стан/куќа (без имот на име)</SelectItem>
            </SelectContent>
          </Select>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger className="w-full md:w-48 h-10 rounded-xl border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ЕУР">Евро (EUR)</SelectItem>
              <SelectItem value="МКД">Денари (MKD)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 1. Income */}
        <section className="glass-card p-6 rounded-3xl space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-blue-600" /> Приходи на домаќинството
          </h2>
          <div className="space-y-4">
            <InputWithLabel
              id="primaryIncome"
              label="Месечен нето приход (кредитобарател)"
              suffix={currency}
              isNumeric
              value={primaryIncome}
              onChange={setPrimaryIncome}
            />
            {coApplicants.map((income, index) => (
              <div key={index} className="flex gap-2 items-end animate-in slide-in-from-top-2">
                <div className="flex-1">
                  <InputWithLabel
                    id={`coApplicant-${index}`}
                    label={`Месечен нето приход (ко-кредитобарател ${index + 1})`}
                    suffix={currency}
                    isNumeric
                    value={income}
                    onChange={(val) => {
                      const newCo = [...coApplicants];
                      newCo[index] = val;
                      setCoApplicants(newCo);
                    }}
                  />
                </div>
                <Button variant="ghost" size="icon" className="mb-1 text-rose-500" onClick={() => setCoApplicants(coApplicants.filter((_, i) => i !== index))}>
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={() => coApplicants.length < 4 && setCoApplicants([...coApplicants, ""])} className="w-full border-dashed h-12">
              <UserPlus className="w-4 h-4 mr-2" /> Додади ко-кредитобарател
            </Button>
            <div className="bg-slate-900 text-white p-4 rounded-2xl flex justify-between items-center">
              <span className="text-xs text-slate-400 uppercase tracking-wider">Вкупни месечни приходи</span>
              <span className="text-xl font-bold">{totalHouseholdIncome.toLocaleString('mk-MK')} {currency}</span>
            </div>
          </div>
        </section>

        {/* 2. Obligations */}
        <section className="glass-card p-6 rounded-3xl space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" /> Постоечки месечни обврски
          </h2>
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-500">Месечни рати по кредити</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {loanPayments.map((val, i) => (
                  <InputWithLabel key={i} id={`loan-${i}`} label="" suffix={currency} isNumeric value={val} onChange={(v) => {
                    const next = [...loanPayments]; next[i] = v; setLoanPayments(next);
                  }} />
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => loanPayments.length < 10 && setLoanPayments([...loanPayments, ""])} className="text-blue-600">
                <Plus className="w-4 h-4 mr-1" /> Додади кредит
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-500">Кредитни картички (3% ануитет)</label>
                {creditCards.map((val, i) => (
                  <InputWithLabel key={i} id={`card-${i}`} label="" suffix={currency} isNumeric value={val} onChange={(v) => {
                    const next = [...creditCards]; next[i] = v; setCreditCards(next);
                  }} />
                ))}
                <Button variant="ghost" size="sm" onClick={() => creditCards.length < 5 && setCreditCards([...creditCards, ""])} className="text-blue-600">
                  <Plus className="w-4 h-4 mr-1" /> Додади картичка
                </Button>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-500">Овердрафти (12% годишна камата)</label>
                {overdrafts.map((val, i) => (
                  <InputWithLabel key={i} id={`od-${i}`} label="" suffix={currency} isNumeric value={val} onChange={(v) => {
                    const next = [...overdrafts]; next[i] = v; setOverdrafts(next);
                  }} />
                ))}
                <Button variant="ghost" size="sm" onClick={() => overdrafts.length < 3 && setOverdrafts([...overdrafts, ""])} className="text-blue-600">
                  <Plus className="w-4 h-4 mr-1" /> Додади овердрафт
                </Button>
              </div>
            </div>

            <div className="bg-slate-100 p-4 rounded-2xl flex justify-between items-center border border-slate-200">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Вкупни постоечки обврски</span>
              <span className="text-xl font-bold text-slate-900">{Math.round(totalExistingObligations).toLocaleString('mk-MK')} {currency}</span>
            </div>
          </div>
        </section>

        {/* 3. Capacity & Params */}
        <section className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-blue-400">Параметри за нов кредит</h3>
              <InputWithLabel id="propVal" label="Проценета вредност на имотот" labelClassName="text-slate-300" suffix={currency} isNumeric value={propertyValue} onChange={setPropertyValue} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-tight truncate">Мин. потребно учество</label>
                  <div className="h-10 px-3 flex items-center bg-slate-800 rounded-xl text-white font-semibold border border-slate-700 text-sm md:text-base whitespace-nowrap overflow-hidden">
                    {Math.round(actualDownPayment).toLocaleString('mk-MK')} {currency}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] md:text-xs font-medium text-slate-400 uppercase tracking-tight truncate">Износ на кредит</label>
                  <div className="h-10 px-3 flex items-center bg-slate-800 rounded-xl text-blue-400 font-semibold border border-slate-700 text-sm md:text-base whitespace-nowrap overflow-hidden">
                    {Math.round(actualLoanAmount).toLocaleString('mk-MK')} {currency}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel id="rate" label="Фиксна камата (%)" labelClassName="text-slate-300" suffix="%" isNumeric value={interestRate} onChange={setInterestRate} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
                <InputWithLabel id="fixedPeriod" label="Период на фиксна (мес)" labelClassName="text-slate-300" suffix="мес" isNumeric value={fixedRatePeriod} onChange={setFixedRatePeriod} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel id="varRate" label="Променлива камата (%)" labelClassName="text-slate-300" suffix="%" isNumeric value={variableRate} onChange={setVariableRate} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
                <InputWithLabel id="term" label="Вкупен рок (мес)" labelClassName="text-slate-300" suffix="мес" isNumeric value={termMonths} onChange={setTermMonths} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
              </div>

              <InputWithLabel id="downPay" label="Ваше учество (опционално)" labelClassName="text-slate-300" suffix={currency} isNumeric value={customDownPayment} onChange={setCustomDownPayment} className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400" />
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-bold text-emerald-400">Кредитна способност</h3>
              <div className="p-4 bg-slate-800 rounded-2xl space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">DSTI лимит ({Math.round(dstiLimit * 100)}%):</span>
                  <span className="font-bold">{Math.round(totalHouseholdIncome * dstiLimit).toLocaleString('mk-MK')} {currency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Макс. дозволена нова рата:</span>
                  <span className={cn("font-bold", maxNewInstallment < 0 ? "text-rose-500" : "text-emerald-400")}>
                    {Math.round(maxNewInstallment).toLocaleString('mk-MK')} {currency}
                  </span>
                </div>
                <div className="h-px bg-slate-700" />
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">LTV лимит ({Math.round(ltvLimit * 100)}%):</span>
                  <span className="font-bold">{Math.round(maxLoanByLTV).toLocaleString('mk-MK')} {currency}</span>
                </div>
              </div>

              <div className="space-y-4">
                {finalIsOverCapacity && (
                  <>
                    <div className="p-4 bg-blue-500/10 border border-blue-500/50 rounded-2xl flex items-start gap-2 text-blue-300 animate-in fade-in slide-in-from-top-2">
                      <Info className="w-5 h-5 flex-shrink-0 text-blue-400" />
                      <div className="text-sm font-medium">
                        Зголемете го вашето учество
                      </div>
                    </div>

                    <div className="p-4 bg-rose-500/10 border border-rose-500/50 rounded-2xl flex items-start gap-2 text-rose-400 animate-in fade-in zoom-in duration-300">
                      <Info className="w-5 h-5 flex-shrink-0 text-rose-500" />
                      <p className="text-sm font-medium">Новата рата го надминува вашиот капацитет за {Math.round(finalMaxMonthlyInstallment - maxNewInstallment).toLocaleString('mk-MK')} {currency}!</p>
                    </div>
                    
                    {hasConsolidatableDebt && (
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/50 rounded-2xl flex items-start gap-2 text-emerald-400 animate-in fade-in slide-in-from-top-2">
                        <TrendingDown className="w-5 h-5 flex-shrink-0 text-emerald-500" />
                        <div className="text-xs leading-relaxed">
                          <span className="font-bold block mb-1">Совет за консолидација:</span>
                          Имате постоечки обврски по кредити, кредитни картички или овердрафти. Размислете за нивно затворање преку рефинансирање (консолидација) за да го зголемите вашиот кредитен капацитет.
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex gap-8 order-2 md:order-1">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Нов DSTI</span>
                <div className="text-xl font-bold text-blue-400">
                  {totalHouseholdIncome > 0 
                    ? Math.round(((finalMaxMonthlyInstallment + totalExistingObligations) / totalHouseholdIncome) * 100) 
                    : 0}%
                </div>
              </div>
              <div className="space-y-1 text-center md:text-left">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Нов LTV</span>
                <div className="text-xl font-bold text-blue-400">
                  {parseFloat(propertyValue) > 0 
                    ? Math.round((actualLoanAmount / parseFloat(propertyValue)) * 100) 
                    : 0}%
                </div>
              </div>
            </div>
            <div className="space-y-1 text-center md:text-right order-1 md:order-2">
              <span className="text-xs text-slate-500 uppercase">Месечна рата (макс)</span>
              <div className="text-3xl font-bold text-emerald-400">{Math.round(finalMaxMonthlyInstallment).toLocaleString('mk-MK')} {currency}</div>
            </div>
          </div>
        </section>

        {/* 4. Amortization */}
        {finalLoanAmount > 0 && (
          <div className="space-y-6">
            <Button variant="ghost" onClick={() => setShowAmortization(!showAmortization)} className="w-full text-blue-600">
              <TableIcon className="w-4 h-4 mr-2" /> {showAmortization ? "Сокриј" : "Прикажи"} амортизационен план
            </Button>

            {showAmortization && (
              <div className="glass-card rounded-3xl overflow-hidden animate-in slide-in-from-top-4">
                <div className="overflow-x-auto max-h-96">
                  <Table>
                    <TableHeader className="bg-slate-50 sticky top-0">
                      <TableRow>
                        <TableHead>Месец</TableHead>
                        <TableHead>Рата</TableHead>
                        <TableHead>Камата</TableHead>
                        <TableHead>Главница</TableHead>
                        <TableHead>Преостанат долг</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {amortizationData.table.map(row => (
                        <TableRow key={row.month}>
                          <TableCell className="text-slate-700">{row.month.toLocaleString('mk-MK')}</TableCell>
                          <TableCell className="text-slate-700">{Math.round(row.payment).toLocaleString('mk-MK')}</TableCell>
                          <TableCell className="text-slate-700">{Math.round(row.interest).toLocaleString('mk-MK')}</TableCell>
                          <TableCell className="text-slate-700">{Math.round(row.principal).toLocaleString('mk-MK')}</TableCell>
                          <TableCell className="text-slate-700 font-medium text-slate-900">{Math.round(row.remaining).toLocaleString('mk-MK')}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-slate-400 text-center italic">
          Ова е приближна пресметка според регулативите на НБРМ (јануари 2026). Консултирајте банка за точна понуда и персонализирани услови.
        </p>
      </div>
    </Layout>
  );
}
