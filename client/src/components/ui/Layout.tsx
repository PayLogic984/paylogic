import { ReactNode } from "react";
import { Navigation } from "../Navigation";

export function Layout({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navigation />
      
      <main className="flex-1 pb-24 md:pb-8 md:p-8 overflow-y-auto h-screen">
        <div className="max-w-5xl mx-auto p-4 md:p-0">
          <header className="mb-8 pt-4 md:pt-0">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
              {title}
            </h1>
            <div className="h-1 w-20 bg-blue-600 mt-2 rounded-full" />
          </header>
          
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
