import React, { useState } from "react";
import { Sparkles, Code2, Settings2, Wallet, RefreshCw, Layers, ExternalLink } from "lucide-react";
import { TrackerSimulator } from "./components/TrackerSimulator";
import { CodeExplorer } from "./components/CodeExplorer";
import { SetupGuide } from "./components/SetupGuide";

export default function App() {
  const [activeTab, setActiveTab] = useState<"simulator" | "code" | "guide">("simulator");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans select-none antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Decorative Upper Light Aurora Accent */}
      <div className="absolute top-0 left-1/4 right-1/4 h-80 bg-gradient-to-b from-blue-500/5 via-indigo-500/5 to-transparent blur-3xl pointer-events-none rounded-full"></div>

      {/* Header Panel styled as Royal Blue navigation bar per Professional Polish instructions */}
      <header className="relative bg-blue-700 text-white shadow-md z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo / Brand Name */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-800 rounded-lg shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white leading-tight flex items-center">
                Smart Money Tracker 
                <span className="text-xs font-normal opacity-70 px-2 border-l border-blue-600 ml-2">v1.0-CI3</span>
              </h1>
              <p className="text-[11px] text-blue-200/80">Pencatat Keuangan Berbasis Kecerdasan Buatan (Gemini AI)</p>
            </div>
          </div>

          {/* User profile card & credentials matching template layout */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4 text-right border-r border-blue-600/60 pr-4 mr-1">
              <div>
                <span className="text-[10px] text-blue-200 block uppercase font-mono tracking-wider">Framework Target</span>
                <span className="text-xs font-semibold text-white">CI 3.1.13</span>
              </div>
              <div>
                <span className="text-[10px] text-blue-200 block uppercase font-mono tracking-wider">DB Engine</span>
                <span className="text-xs font-semibold text-white">MySQL</span>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-[10px] opacity-75 leading-none">Selamat Datang,</p>
              <p className="text-xs font-semibold">Senior Dev</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-800 flex items-center justify-center border border-blue-400 font-bold select-none text-sm text-white">
              SD
            </div>
          </div>

        </div>
      </header>

      {/* Main Tab Controller Bar with Soft Light Accents */}
      <section className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3 overflow-x-auto scroller-none">
            
            <button
              id="tab_btn_simulator"
              onClick={() => setActiveTab("simulator")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-nowrap transition-all duration-200 ${
                activeTab === "simulator"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Simulasi Tracker (AI)</span>
            </button>

            <button
              id="tab_btn_code"
              onClick={() => setActiveTab("code")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-nowrap transition-all duration-200 ${
                activeTab === "code"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Eksplor Kode CI3 MVC</span>
            </button>

            <button
              id="tab_btn_guide"
              onClick={() => setActiveTab("guide")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-nowrap transition-all duration-200 ${
                activeTab === "guide"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
              }`}
            >
              <Settings2 className="w-4 h-4" />
              <span>Petunjuk Setup Lokal</span>
            </button>

          </div>
        </div>
      </section>

      {/* Main Container Views */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10">
        
        {activeTab === "simulator" && (
          <div className="space-y-6">
            <div className="mb-2 text-left">
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                Simulator Ekstraksi Keuangan
              </h2>
              <p className="text-xs text-slate-500">
                Uji coba alur kerja AI Gemini mengekstrak data dari masukan bahasa natural Anda, lalu saksikan data terstruktur dicatat otomatis ke dalam simulasi MySQL.
              </p>
            </div>
            <TrackerSimulator />
          </div>
        )}

        {activeTab === "code" && (
          <div className="space-y-6">
            <div className="mb-2 text-left">
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                Kode MVC & Skema SQL Pendukung
              </h2>
              <p className="text-xs text-slate-500">
                Tinjau dan salin struktur kode MVC CodeIgniter 3 murni yang bersih, handal, dan siap dijalankan langsung di lingkungan hosting lokal PHP Anda.
              </p>
            </div>
            <CodeExplorer />
          </div>
        )}

        {activeTab === "guide" && (
          <div className="space-y-6">
            <div className="mb-2 text-left">
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                Panduan Penerapan Kode
              </h2>
              <p className="text-xs text-slate-500">
                Langkah-langkah menyambungkan database mysql lokal, mengonfigurasi autoloader CI3, serta memasukkan API Key Gemini dengan aman.
              </p>
            </div>
            <SetupGuide />
          </div>
        )}

      </main>

      {/* Footer Branding Area */}
      <footer className="border-t border-slate-200 py-6 bg-white text-slate-500 text-xs shadow-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Smart Money Tracker. Dikompilasi dengan standar performa premium.</p>
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-lg select-all shadow-2xs">
            <span className="font-mono text-[10px] text-slate-400">CI3 Local URL:</span>
            <span className="font-mono text-[10px] font-bold text-blue-600">http://localhost/smart_money_tracker</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
