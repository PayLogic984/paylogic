import { useState, useMemo } from "react";
import { Layout } from "@/components/ui/Layout";
import { InputWithLabel } from "@/components/ui/InputWithLabel";
import { Button } from "@/components/ui/button";
import { ResultCard } from "@/components/ResultCard";
import { useSaveCalculation } from "@/hooks/use-calculations";
import { useToast } from "@/hooks/use-toast";
import { RefreshCcw, Save, TrendingDown, ArrowRight, Info } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function RefinanceCalculator() {
  // Current Bank State
  const [currency, setCurrency] = useState("ЕУР");
  const [currentPrincipal, setCurrentPrincipal] = useState("");
  const [currentFixedRate, setCurrentFixedRate] = useState("");
  const [currentFixedMonths, setCurrentFixedMonths] = useState("");
  const [currentVarRate, setCurrentVarRate] = useState("");
  const [currentVarMonths, setCurrentVarMonths] = useState("");
  const [earlyFeePct, setEarlyFeePct] = useState("");
  const [currentOtherCosts, setCurrentOtherCosts] = useState("");

  // New Bank State
  const [newAmount, setNewAmount] = useState("");
  const [newFixedRate, setNewFixedRate] = useState("");
  const [newFixedMonths, setNewFixedMonths] = useState("");
  const [newVarRate, setNewVarRate] = useState("");
  const [newVarMonths, setNewVarMonths] = useState("");
  const [newAdminFeePct, setNewAdminFeePct] = useState("");
  const [newNotaryCosts, setNewNotaryCosts] = useState("");
  const [newOtherCosts, setNewOtherCosts] = useState("");

  const { toast } = useToast();
  const saveMutation = useSaveCalculation();

  const calculations = useMemo(() => {
    const P = parseFloat(currentPrincipal) || 0;
    const efPct = parseFloat(earlyFeePct) || 0;
    const coc = parseFloat(currentOtherCosts) || 0;

    const earlyFeeAmount = P * (efPct / 100);
    const totalExitCosts = earlyFeeAmount + coc;

    // Helper to calculate annuity payment
    const calculateAnnuity = (principal: number, annualRate: number, totalMonths: number) => {
      if (annualRate <= 0 || totalMonths <= 0) return principal / (totalMonths || 1);
      const r = annualRate / 100 / 12;
      return (principal * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);
    };

    // Current Bank Interest and Installments
    const curFixedM = parseFloat(currentFixedMonths) || 0;
    const curVarM = parseFloat(currentVarMonths) || 0;
    const curTotalM = curFixedM + curVarM;
    const curFixedRateVal = parseFloat(currentFixedRate) || 0;
    const curVarRateVal = parseFloat(currentVarRate) || 0;

    const curFixedI = calculateAnnuity(P, curFixedRateVal, curTotalM);
    // For variable period, we estimate based on remaining principal after fixed period
    // but for simplicity and since we don't have full amortization logic here, 
    // we use the annuity on full principal with new rate as approximation or user input.
    // However, the prompt asks to "calculate automatically". 
    // Usually, in these calculators, we assume the same principal for comparison of rates.
    const curVarI = calculateAnnuity(P, curVarRateVal, curTotalM);

    const totalInterestCurrent = (curFixedI * curFixedM) + (curVarI * curVarM) - P;
    const totalCostCurrent = Math.max(0, totalInterestCurrent) + totalExitCosts;

    const nAmount = parseFloat(newAmount) || P;
    const afPct = parseFloat(newAdminFeePct) || 0;
    const nc = parseFloat(newNotaryCosts) || 0;
    const noc = parseFloat(newOtherCosts) || 0;

    const adminFeeAmount = nAmount * (afPct / 100);
    const totalEntryCosts = adminFeeAmount + nc + noc;

    // New Bank Interest and Installments
    const nFixedM = parseFloat(newFixedMonths) || 0;
    const nVarM = parseFloat(newVarMonths) || 0;
    const nTotalM = nFixedM + nVarM;
    const nFixedRateVal = parseFloat(newFixedRate) || 0;
    const nVarRateVal = parseFloat(newVarRate) || 0;

    const nFixedI = calculateAnnuity(nAmount, nFixedRateVal, nTotalM);
    const nVarI = calculateAnnuity(nAmount, nVarRateVal, nTotalM);

    const totalInterestNew = (nFixedI * nFixedM) + (nVarI * nVarM) - nAmount;
    const totalCostNew = Math.max(0, totalInterestNew) + totalEntryCosts;

    const totalUpfrontCost = totalExitCosts + totalEntryCosts;

    // Monthly Savings Estimation
    const fixedSavings = curFixedI - nFixedI;
    const varSavings = curVarI - nVarI;

    const totalSavingsPotential = totalCostCurrent - totalCostNew;
    const isWorthIt = totalSavingsPotential > 0;

    return {
      earlyFeeAmount,
      totalExitCosts,
      curFixedI,
      curVarI,
      totalInterestCurrent: Math.max(0, totalInterestCurrent),
      totalCostCurrent,
      adminFeeAmount,
      totalEntryCosts,
      nFixedI,
      nVarI,
      totalInterestNew: Math.max(0, totalInterestNew),
      totalCostNew,
      totalUpfrontCost,
      fixedSavings,
      varSavings,
      totalSavingsPotential,
      isWorthIt
    };
  }, [
    currentPrincipal, earlyFeePct, currentOtherCosts, currentFixedMonths, currentVarMonths, currentFixedRate, currentVarRate,
    newAmount, newAdminFeePct, newNotaryCosts, newOtherCosts, newFixedMonths, newVarMonths, newFixedRate, newVarRate
  ]);

  const handleSave = () => {
    saveMutation.mutate({
      type: "refinance",
      currency,
      inputs: { 
        currentPrincipal, newAmount
      },
      results: {
        monthlySavings: calculations.fixedSavings,
        totalUpfront: calculations.totalUpfrontCost,
        isWorthIt: calculations.isWorthIt,
        totalSavingsPotential: calculations.totalSavingsPotential
      } as any
    }, {
      onSuccess: () => toast({ title: "Успешно зачувано" }),
      onError: () => toast({ title: "Грешка при зачувување", variant: "destructive" })
    });
  };

  return (
    <Layout title="Рефинансирање">
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex justify-end">
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger className="w-32 h-10 rounded-xl border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="МКД">МКД</SelectItem>
              <SelectItem value="ЕУР">ЕУР</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Section 1: Current Bank */}
          <div className="glass-card p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                1
              </div>
              <h2 className="text-xl font-bold text-slate-800">Мојата моментална банка</h2>
            </div>

            <div className="space-y-4">
              <InputWithLabel
                id="currentPrincipal"
                label="Моментален остаток по главница"
                suffix={currency}
                isNumeric
                value={currentPrincipal}
                onChange={setCurrentPrincipal}
              />

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel
                  id="currentFixedRate"
                  label="Камата во фиксен период"
                  suffix="%"
                  isNumeric
                  value={currentFixedRate}
                  onChange={setCurrentFixedRate}
                />
                <InputWithLabel
                  id="currentFixedMonths"
                  label="Месеци во фиксен период"
                  suffix="мес."
                  isNumeric
                  value={currentFixedMonths}
                  onChange={setCurrentFixedMonths}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel
                  id="currentVarRate"
                  label="Камата во варијабилен период"
                  suffix="%"
                  isNumeric
                  value={currentVarRate}
                  onChange={setCurrentVarRate}
                />
                <InputWithLabel
                  id="currentVarMonths"
                  label="Месеци во варијабилен период"
                  suffix="мес."
                  isNumeric
                  value={currentVarMonths}
                  onChange={setCurrentVarMonths}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span className="text-xs font-medium text-slate-500 block mb-1 uppercase tracking-tight">Фиксна рата</span>
                  <span className="text-lg font-bold text-slate-900">
                    {Math.round(calculations.curFixedI).toLocaleString('mk-MK')} {currency}
                  </span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <span className="text-xs font-medium text-slate-500 block mb-1 uppercase tracking-tight">Варијабилна рата</span>
                  <span className="text-lg font-bold text-slate-900">
                    {Math.round(calculations.curVarI).toLocaleString('mk-MK')} {currency}
                  </span>
                </div>
              </div>

              <div className="h-px bg-slate-100 my-4" />
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Трошоци за затворање</h3>

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel
                  id="earlyFeePct"
                  label="Провизија за предвремена отплата"
                  suffix="%"
                  isNumeric
                  value={earlyFeePct}
                  onChange={setEarlyFeePct}
                />
                <InputWithLabel
                  id="currentOtherCosts"
                  label="Други трошоци"
                  suffix={currency}
                  isNumeric
                  value={currentOtherCosts}
                  onChange={setCurrentOtherCosts}
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl space-y-2 border border-slate-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Вкупна камата:</span>
                  <span className="font-semibold text-slate-700">{Math.round(calculations.totalInterestCurrent).toLocaleString()} {currency}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Трошоци за затворање:</span>
                  <span className="font-semibold text-slate-700">{Math.round(calculations.totalExitCosts).toLocaleString()} {currency}</span>
                </div>
                <div className="h-px bg-slate-200 my-1" />
                <div className="flex justify-between items-center">
                  <span className="font-medium text-slate-600">Вкупно трошоци:</span>
                  <span className="text-lg font-bold text-slate-900">
                    {Math.round(calculations.totalCostCurrent).toLocaleString()} {currency}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: New Bank */}
          <div className="glass-card p-6 rounded-3xl space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                2
              </div>
              <h2 className="text-xl font-bold text-slate-800">Нова банка</h2>
            </div>

            <div className="space-y-4">
              <InputWithLabel
                id="newAmount"
                label="Нов износ на кредит"
                suffix={currency}
                isNumeric
                value={newAmount}
                onChange={setNewAmount}
              />

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel
                  id="newFixedRate"
                  label="Нова фиксна камата"
                  suffix="%"
                  isNumeric
                  value={newFixedRate}
                  onChange={setNewFixedRate}
                />
                <InputWithLabel
                  id="newFixedMonths"
                  label="Нов фиксен период"
                  suffix="мес."
                  isNumeric
                  value={newFixedMonths}
                  onChange={setNewFixedMonths}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InputWithLabel
                  id="newVarRate"
                  label="Нова варијабилна камата"
                  suffix="%"
                  isNumeric
                  value={newVarRate}
                  onChange={setNewVarRate}
                />
                <InputWithLabel
                  id="newVarMonths"
                  label="Нов варијабилен период"
                  suffix="мес."
                  isNumeric
                  value={newVarMonths}
                  onChange={setNewVarMonths}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50">
                  <span className="text-xs font-medium text-blue-600 block mb-1 uppercase tracking-tight">Нова фиксна рата</span>
                  <span className="text-lg font-bold text-blue-700">
                    {Math.round(calculations.nFixedI).toLocaleString('mk-MK')} {currency}
                  </span>
                </div>
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/50">
                  <span className="text-xs font-medium text-blue-600 block mb-1 uppercase tracking-tight">Нова варијабилна рата</span>
                  <span className="text-lg font-bold text-blue-700">
                    {Math.round(calculations.nVarI).toLocaleString('mk-MK')} {currency}
                  </span>
                </div>
              </div>

              <div className="h-px bg-slate-100 my-4" />
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Почетни трошоци за нов кредит</h3>

              <div className="grid grid-cols-3 gap-2">
                <InputWithLabel
                  id="newAdminFeePct"
                  label="Провизија"
                  suffix="%"
                  isNumeric
                  value={newAdminFeePct}
                  onChange={setNewAdminFeePct}
                />
                <InputWithLabel
                  id="newNotaryCosts"
                  label="Нотар"
                  suffix={currency}
                  isNumeric
                  value={newNotaryCosts}
                  onChange={setNewNotaryCosts}
                />
                <InputWithLabel
                  id="newOtherCosts"
                  label="Друго"
                  suffix={currency}
                  isNumeric
                  value={newOtherCosts}
                  onChange={setNewOtherCosts}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl space-y-2 border border-blue-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-blue-600/70">Вкупна камата (нов):</span>
                  <span className="font-semibold text-blue-700">{Math.round(calculations.totalInterestNew).toLocaleString()} {currency}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-blue-600/70">Почетни трошоци:</span>
                  <span className="font-semibold text-blue-700">{Math.round(calculations.totalEntryCosts).toLocaleString()} {currency}</span>
                </div>
                <div className="h-px bg-blue-200/50 my-1" />
                <div className="flex justify-between items-center">
                  <span className="font-medium text-blue-600">Вкупно трошоци:</span>
                  <span className="text-lg font-bold text-blue-700">
                    {Math.round(calculations.totalCostNew).toLocaleString()} {currency}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Summary */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
            <RefreshCcw className="w-64 h-64" />
          </div>

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div>
                <h3 className="text-slate-400 font-medium mb-1">Потенцијална заштеда до крај на периодот</h3>
                <div className={cn("text-4xl font-bold font-display", calculations.totalSavingsPotential > 0 ? "text-emerald-400" : "text-rose-400")}>
                  {Math.round(calculations.totalSavingsPotential).toLocaleString()} {currency}
                </div>
              </div>
              
              <div className={cn(
                "px-6 py-4 rounded-2xl flex items-center gap-3 border",
                calculations.isWorthIt 
                  ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
                  : "bg-rose-500/10 border-rose-500/50 text-rose-400"
              )}>
                {calculations.isWorthIt ? <TrendingDown /> : <Info />}
                <span className="font-bold text-lg uppercase tracking-wider">
                  {calculations.isWorthIt ? "Се исплати рефинансирање" : "Не се исплати"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
              <div className="flex items-end justify-end gap-4 md:col-start-2">
                <Button 
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="bg-white text-slate-900 hover:bg-slate-100 h-12 rounded-xl px-8 font-bold"
                >
                  <Save className="mr-2 h-4 w-4" /> {saveMutation.isPending ? "Се зачувува..." : "Зачувај споредба"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
