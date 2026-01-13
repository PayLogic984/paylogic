import { Layout } from "@/components/ui/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { 
  Calculator, 
  TrendingUp, 
  PieChart, 
  RefreshCcw, 
  Car, 
  ShieldCheck, 
  Shield, 
  BookOpen, 
  UserCheck, 
  ArrowRight,
  Lock,
  Target,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const categories = [
    { 
      href: "/credit", 
      label: "Кредити", 
      icon: Calculator, 
      desc: "Пресметајте ги ратите и вкупните трошоци за вашите нови кредити.",
      color: "bg-blue-50 text-blue-600"
    },
    { 
      href: "/affordability", 
      label: "Кредитна способност", 
      icon: TrendingUp, 
      desc: "Дознајте колкав кредит можете да си дозволите според вашите приходи.",
      color: "bg-emerald-50 text-emerald-600"
    },
    { 
      href: "/investment", 
      label: "Инвестиции", 
      icon: PieChart, 
      desc: "Планирајте ја вашата иднина преку проекции за долгорочни инвестиции.",
      color: "bg-indigo-50 text-indigo-600"
    },
    { 
      href: "/refinance", 
      label: "Рефинансирање", 
      icon: RefreshCcw, 
      desc: "Проверете дали ви се исплати да го префрлите кредитот во друга банка.",
      color: "bg-amber-50 text-amber-600"
    },
    { 
      href: "/leasing", 
      label: "Лизинг", 
      icon: Car, 
      desc: "Пресметајте ги условите за лизинг на возило или опрема.",
      color: "bg-rose-50 text-rose-600"
    },
    { 
      href: "#", 
      label: "Осигурување / Фондови", 
      icon: ShieldCheck, 
      desc: "Наскоро: Алатки за анализа на полиси и пензиски фондови.",
      color: "bg-slate-50 text-slate-400",
      comingSoon: true
    },
  ];

  return (
    <Layout title="Добредојдовте на PayLogic">
      <div className="space-y-24 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-[3rem] bg-slate-900 text-white p-8 md:p-20 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 bg-emerald-600/10 rounded-full blur-[80px]" />
          
          <div className="relative z-10 max-w-2xl space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest">
              <Lock className="w-3 h-3" /> Независна Платформа
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              Разбери пред да потпишеш.
            </h1>
            <p className="text-xl text-slate-400 leading-relaxed max-w-lg">
              PayLogic е вашата дестинација за јасна финансиска едукација и објективни анализи. Донесувајте одлуки со логика, а не со притисок.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white h-14 px-8 rounded-2xl text-lg font-bold shadow-lg shadow-blue-600/20">
                <Link href="/affordability">Започни со пресметка</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-slate-700 text-white hover:bg-slate-800 h-14 px-8 rounded-2xl text-lg font-bold transition-all">
                <Link href="/about">Како функционира</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Избери област и започни со анализа</h2>
            <p className="text-slate-500 text-lg">Користете ги нашите бесплатни алатки за да добиете јасна слика за вашите финансии.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <Link key={idx} href={cat.href}>
                <Card className={cn(
                  "group hover-elevate cursor-pointer border-slate-100 rounded-[2rem] transition-all duration-300 h-full",
                  cat.comingSoon && "opacity-60 grayscale cursor-not-allowed pointer-events-none"
                )}>
                  <CardContent className="p-8 space-y-4">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110", cat.color)}>
                      <cat.icon className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        {cat.label}
                        {!cat.comingSoon && <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 text-blue-600" />}
                      </h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        {cat.desc}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Why PayLogic */}
        <section className="glass-card rounded-[3rem] p-12 md:p-20 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Објективна платформа</h3>
            <p className="text-slate-600 leading-relaxed">Нашите анализи се засновани на пресметки, регулативи и транспарентни методологии.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white mb-6">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Јасна финансиска едукација</h3>
            <p className="text-slate-600 leading-relaxed">Ги претвораме комплицираните финансиски термини во јасен и разбирлив јазик достапен за секого.</p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center text-white mb-6">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Фокус на корисникот</h3>
            <p className="text-slate-600 leading-relaxed">PayLogic постои за да биде секогаш на ваша страна, помагајќи ви да ги заштитите вашите интереси.</p>
          </div>
        </section>

        {/* How it Works */}
        <section className="space-y-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">Како функционира PayLogic</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: "01", title: "Внесете податоци", desc: "Користете ги нашите калкулатори за да ги внесете параметрите на вашата финансиска понуда или план." },
              { step: "02", title: "Добијте анализа", desc: "Нашиот систем веднаш генерира детална анализа, визуелизации и проверка на финансиската способност." },
              { step: "03", title: "Одлучете паметно", desc: "Со сите информации на дланка, вие сте подготвени да комуницирате со финансиските институции или самостојно да донесете финална одлука." }
            ].map((step, i) => (
              <div key={i} className="relative group">
                <div className="text-6xl font-black text-slate-100 absolute -top-8 -left-4 group-hover:text-blue-50 transition-colors duration-300">{step.step}</div>
                <div className="relative z-10 space-y-2 pt-4">
                  <h4 className="text-xl font-bold text-slate-900">{step.title}</h4>
                  <p className="text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Philosophy Section */}
        <section className="bg-blue-600 rounded-[3rem] p-12 md:p-20 text-white text-center space-y-8 relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-700 to-blue-500" />
          <div className="relative z-10 max-w-4xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl font-bold leading-tight italic">
              „Финансиската писменост е основа за лична стабилност, слобода и достоинство.“
            </h2>
            <div className="w-20 h-1.5 bg-white/30 mx-auto rounded-full" />
            <p className="text-blue-100 text-lg md:text-2xl font-medium leading-relaxed">
              PayLogic е тука да ви го осветли патот низ комплицираниот свет на финансиите. Секоја информирана одлука денес е инвестиција во вашата подобра иднина.
            </p>
          </div>
        </section>

        {/* Footer Text */}
        <footer className="pt-12 border-t border-slate-200 text-center">
          <p className="text-slate-400 text-xs leading-relaxed max-w-2xl mx-auto italic">
            Напомена: Платформата PayLogic е независен едукативен сервис. Информациите и пресметките се од информативен карактер. Платформата може да содржи комерцијални партнерства со финансиски институции, кои секогаш ќе бидат јасно означени и нема да влијаат врз објективноста на нашите математички анализи.
          </p>
        </footer>
      </div>
    </Layout>
  );
}
