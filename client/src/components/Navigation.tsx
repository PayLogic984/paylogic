import { Link, useLocation } from "wouter";
import { Calculator, PieChart, RefreshCcw, Car, History, TrendingUp, Info, Home as HomeIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Почетна", icon: HomeIcon },
  { href: "/credit", label: "Кредити", icon: Calculator },
  { href: "/affordability", label: "Кредитна способност", icon: TrendingUp },
  { href: "/investment", label: "Инвестиции", icon: PieChart },
  { href: "/refinance", label: "Рефинансирање", icon: RefreshCcw },
  { href: "/leasing", label: "Лизинг", icon: Car },
  { href: "/history", label: "Историја", icon: History },
  { href: "/about", label: "За нас", icon: Info },
];

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 pb-safe md:static md:pb-0 md:border-t-0 md:border-r md:w-64 md:h-screen md:flex-shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:shadow-none">
      <div className="flex flex-row md:flex-col h-full justify-around md:justify-start md:p-6 md:space-y-2 overflow-x-auto md:overflow-x-visible no-scrollbar">
        
        {/* Logo for Desktop */}
        <div className="hidden md:flex flex-col gap-1 px-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20 text-white">
              <Calculator className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-2xl text-blue-600 tracking-tight leading-tight">
              PayLogic
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium ml-[52px] -mt-1 uppercase tracking-wider">
            логика пред одлука
          </span>
        </div>

        {items.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex flex-col md:flex-row items-center md:gap-3 p-3 md:px-4 md:py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive
                    ? "text-blue-600 md:bg-blue-50 md:shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                <item.icon
                  className={cn(
                    "w-6 h-6 mb-1 md:mb-0 transition-transform duration-200 group-hover:scale-110",
                    isActive ? "text-blue-600 fill-blue-600/10" : "text-slate-400 group-hover:text-slate-600"
                  )}
                />
                <span className={cn("text-[10px] md:text-sm font-medium", isActive ? "font-semibold" : "")}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
