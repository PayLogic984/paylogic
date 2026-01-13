import { Layout } from "@/components/ui/Layout";
import { Info, Target, Eye } from "lucide-react";

export default function AboutUs() {
  return (
    <Layout title="За нас">
      <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="glass-card p-8 md:p-12 rounded-[2.5rem] space-y-10">
          
          {/* Main Content */}
          <div className="space-y-6 text-slate-700 leading-relaxed text-lg">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20 text-white">
                <Info className="w-7 h-7" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">За PayLogic</h2>
            </div>

            <p className="text-xl font-semibold text-slate-900 leading-snug">
              PayLogic е независна финансиска платформа создадена со една јасна цел –
              да им помогне на луѓето да донесуваат подобри, посигурни и поинформирани финансиски одлуки.
            </p>

            <p>
              Веруваме дека секој има право да ги разбере своите финансиски можности, обврски и ризици – јасно, транспарентно и без комплициран јазик.
            </p>

            <div className="space-y-6 bg-slate-50 p-8 rounded-3xl border border-slate-100 shadow-sm my-8">
              <p className="font-bold text-slate-900 text-xl">
                PayLogic нуди објективни пресметки, едукативни информации и практични алатки кои им овозможуваат на корисниците:
              </p>
              <ul className="space-y-4 ml-2">
                <li className="flex items-start gap-3 text-slate-800 font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2.5 flex-shrink-0" />
                  <span>да ги разберат трошоците, придобивките и ризиците поврзани со различни финансиски производи и обврски,</span>
                </li>
                <li className="flex items-start gap-3 text-slate-800 font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2.5 flex-shrink-0" />
                  <span>да ја проценат својата финансиска способност,</span>
                </li>
                <li className="flex items-start gap-3 text-slate-800 font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2.5 flex-shrink-0" />
                  <span>да споредуваат различни сценарија,</span>
                </li>
                <li className="flex items-start gap-3 text-slate-800 font-medium">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-2.5 flex-shrink-0" />
                  <span>и да носат одлуки со поголема сигурност и самодоверба.</span>
                </li>
              </ul>
            </div>

            <p className="font-medium text-slate-900">
              PayLogic не е банка, не е финансиска институција и не нуди финансиски производи.
              Ние сме независна информативна и едукативна платформа.
            </p>

            <div className="border-l-4 border-blue-600 pl-8 italic text-slate-600 py-4 bg-blue-50/30 rounded-r-2xl my-6 text-xl">
              Нашата улога не е да ви кажеме што да направите, туку да ви помогнеме да разберете што значат вашите опции.
            </div>

            <p>
              Веруваме дека финансиската писменост е основа за лична стабилност, слобода и достоинство.
              Затоа PayLogic постои за да биде јасен, објективен и секогаш на страната на корисникот.
            </p>
          </div>

          <div className="h-px bg-slate-100 w-full" />

          {/* Mission & Vision */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">Нашата мисија</h3>
              </div>
              <p className="text-slate-700 leading-relaxed">
                Нашата мисија е да ја зголемиме финансиската писменост и самодоверба на луѓето преку јасни, објективни и разбирливи информации, алатки и анализи кои помагаат во донесување подобри финансиски одлуки.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                  <Eye className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">Нашата визија</h3>
              </div>
              <p className="text-slate-700 leading-relaxed">
                Нашата визија е PayLogic да стане најдоверливата независна финансиска платформа во регионот — место каде што луѓето прво се информираат, а потоа одлучуваат.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
