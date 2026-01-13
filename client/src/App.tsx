import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import CreditCalculator from "@/pages/CreditCalculator";
import InvestmentCalculator from "@/pages/InvestmentCalculator";
import RefinanceCalculator from "@/pages/RefinanceCalculator";
import LeasingCalculator from "@/pages/LeasingCalculator";
import History from "@/pages/History";
import AffordabilityCalculator from "@/pages/AffordabilityCalculator";
import AboutUs from "@/pages/AboutUs";
import Home from "@/pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/credit" component={CreditCalculator} />
      <Route path="/affordability" component={AffordabilityCalculator} />
      <Route path="/investment" component={InvestmentCalculator} />
      <Route path="/refinance" component={RefinanceCalculator} />
      <Route path="/leasing" component={LeasingCalculator} />
      <Route path="/history" component={History} />
      <Route path="/about" component={AboutUs} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
