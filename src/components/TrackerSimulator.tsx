import React, { useState, useEffect } from "react";
import { Sparkles, Calendar, Tag, CreditCard, ChevronRight, Activity, Terminal, CheckCircle2, RotateCcw, AlertTriangle } from "lucide-react";
import { Transaction, GeminiResponse } from "../types";

export function TrackerSimulator() {
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Debug Terminal Log State
  const [currentLogs, setCurrentLogs] = useState<string[]>([]);
  const [geminiResult, setGeminiResult] = useState<any | null>(null);

  // Load transactions on mount
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/transactions");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error("Gagal mengambil data transaksi simulator", e);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus semua data transaksi simulator?")) {
      return;
    }
    try {
      const res = await fetch("/api/transactions", { method: "DELETE" });
      if (res.ok) {
        setTransactions([]);
        setInputText("");
        setGeminiResult(null);
        setCurrentLogs([]);
        setSuccessMsg("Riwayat transaksi simulator berhasil di-reset!");
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (e) {
      console.error("Gagal meriset data", e);
    }
  };

  const addLog = (msg: string) => {
    setCurrentLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleProcessAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setGeminiResult(null);
    setCurrentLogs([]);

    addLog("🔥 Menerima input raw text dari textarea view dashboard.php");
    addLog(`📝 Text: "${inputText}"`);
    addLog("⚙️ Mengirim POST request ke endpoint CodeIgniter Controller: Transaction/process");
    
    try {
      addLog("🚀 Controller menyiapkan payload data dan menginisiasi cURL ke Gemini API...");
      
      const payloadText = JSON.stringify({ text: inputText });
      addLog(`📡 POST payload dikompilasi dengan prompt penjamin format JSON murni`);

      // Call our node express backend which proxies the call
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payloadText,
      });

      if (!res.ok) {
        const jsonErr = await res.json();
        throw new Error(jsonErr.error || "Gagal memproses AI transaksi");
      }

      const result = await res.json();
      
      addLog("⚡ Koneksi cURL sukses, HTTP Code 200 dari Google AI Gateway!");
      addLog("🎨 Response berhasil didapatkan. Melakukan parsing teks ke JSON...");
      
      if (result.success && result.data) {
        const parsedNode = result.data;
        setGeminiResult(parsedNode);

        addLog(`✅ Raw JSON berhasil terekstrak!`);
        addLog(`📊 Extracted Object: { nominal: ${parsedNode.amount}, kategori: "${parsedNode.category}", deskripsi: "${parsedNode.description}" }`);
        addLog("💾 Menjalankan insert database MySQL via CI_Model: $this->Transaction_model->insert_transaction()");
        
        // Refresh local cache list
        fetchTransactions();
        
        setSuccessMsg("Sukses! AI Gemini berhasil mengekstrak info & merekam transaksi.");
        setInputText("");
      } else {
        throw new Error(result.error || "Data parsing gagal");
      }
    } catch (err: any) {
      addLog("❌ Terjadi kegagalan proses ekstraksi API.");
      setErrorMsg(err.message || "Gagal menterjemahkan teks aktivitas pengeluaran.");
    } finally {
      setLoading(false);
    }
  };

  const sampleInputs = [
    "Makan bakso sama es teh abis 35rb",
    "Beli premium buat motor honda 120 ribu tadi sore",
    "Jajan kopi starbucks dingin bayar 65000 pakai gopay",
    "Bayar uang kosan bulanan 1.200.000",
  ];

  // Helper to dynamically color badges
  const getBadgeClass = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes("food") || cat.includes("beverage") || cat.includes("makan") || cat.includes("minum")) {
      return "bg-orange-100 text-orange-600 border-orange-100";
    }
    if (cat.includes("transport") || cat.includes("bensin") || cat.includes("travel")) {
      return "bg-blue-100 text-blue-600 border-blue-100";
    }
    if (cat.includes("util") || cat.includes("tagihan") || cat.includes("listrik")) {
      return "bg-amber-100 text-amber-600 border-amber-100";
    }
    if (cat.includes("shop") || cat.includes("belanja")) {
      return "bg-green-100 text-green-600 border-green-100";
    }
    if (cat.includes("enter") || cat.includes("hiburan") || cat.includes("recreation")) {
      return "bg-rose-100 text-rose-600 border-rose-100";
    }
    if (cat.includes("health") || cat.includes("obat") || cat.includes("vitamin")) {
      return "bg-teal-100 text-teal-600 border-teal-100";
    }
    if (cat.includes("educ") || cat.includes("course") || cat.includes("belajar")) {
      return "bg-purple-100 text-purple-600 border-purple-100";
    }
    return "bg-slate-100 text-slate-600 border-slate-100";
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div id="tracker_simulator_container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Simulation Input Panel */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-extrabold text-slate-800">AI Input Tracking</h3>
          </div>
          
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Ketik pengeluaranmu hari ini (Bahasa Natural):
          </p>

          <form onSubmit={handleProcessAI} className="space-y-4">
            <div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={loading}
                className="w-full p-4 h-32 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none resize-none text-slate-800 leading-relaxed font-sans placeholder-slate-400"
                placeholder="Contoh: Makan siang nasi padang 25rb..."
                required
              />
            </div>

            <button
              id="submit_process_ai"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-40 select-none cursor-pointer"
            >
              {loading ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin text-blue-200" />
                  <span>Sedang Menganalisis...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>Proses Gemini AI</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Sandbox Inputs */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Klik Contoh Kalimat Jajal:
            </h4>
            <div className="flex flex-col gap-1.5">
              {sampleInputs.map((sample, i) => (
                <button
                  key={i}
                  disabled={loading}
                  onClick={() => setInputText(sample)}
                  className="text-xs text-slate-600 hover:text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg border border-slate-100 hover:border-blue-200 text-left transition-all truncate font-medium bg-slate-50/50"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Status Feedbacks */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 flex gap-3">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
            <div>
              <p className="font-bold mb-0.5">Analisis Gagal</p>
              <p className="text-red-600">{errorMsg}</p>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-700 flex gap-3">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold mb-0.5">Berhasil Dicatat</p>
              <p className="text-emerald-600">{successMsg}</p>
            </div>
          </div>
        )}
      </div>

      {/* Simulator Execution Logs & DB table */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Real-time DB Table simulation */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex-1 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Riwayat Transaksi Terakhir (MySQL)
                </h3>
                <p className="text-xs text-slate-500">Sinkronisasi virtual dari skema tabel CodeIgniter 3</p>
              </div>

              {transactions.length > 0 && (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200 font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset DB
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
              <table className="w-full border-collapse text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 uppercase tracking-wider text-[10px] font-bold">Tanggal</th>
                    <th className="py-3 px-4 uppercase tracking-wider text-[10px] font-bold">Deskripsi</th>
                    <th className="py-3 px-4 uppercase tracking-wider text-[10px] font-bold">Kategori</th>
                    <th className="py-3 px-4 uppercase tracking-wider text-[10px] font-bold text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400 font-medium italic">
                        Belum ada data di basisdata MySQL. Coba transaksikan aktivitas Anda melalui form sebelah kiri!
                      </td>
                    </tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400 text-nowrap italic">
                          {tx.created_at}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {tx.description}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block border rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeClass(tx.category)}`}>
                            {tx.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right text-red-600 font-bold font-mono">
                          - {formatRupiah(tx.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-500 font-medium flex justify-between items-center bg-slate-50 -mx-5 -mb-5 px-5 py-3 rounded-b-2xl">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Database Server: <strong>Connected (InnoDB)</strong>
            </span>
            <span>Total Record: <strong>{transactions.length}</strong></span>
          </div>
        </div>

        {/* cURL Console Terminal Diagnostics */}
        <div className="bg-slate-900 border border-slate-200/50 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 text-slate-400 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>AI cURL Diagnostics & Controller Logs</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">logs.txt</span>
          </div>

          <div className="p-4 font-mono text-xs max-h-[220px] overflow-y-auto bg-slate-950 text-slate-400">
            {currentLogs.length === 0 ? (
              <span className="text-slate-600 block italic">Terminal siaga. Klik "Proses Gemini AI" untuk merekam payload audit API...</span>
            ) : (
              <div className="space-y-1.5">
                {currentLogs.map((log, index) => {
                  let color = "text-slate-400";
                  if (log.includes("✅") || log.includes("sukses")) color = "text-emerald-400";
                  if (log.includes("❌")) color = "text-red-400";
                  if (log.includes("🚀") || log.includes("📡")) color = "text-teal-400";
                  if (log.includes("📊")) color = "text-indigo-400";
                  if (log.includes("📝")) color = "text-amber-300 font-medium";

                  return (
                    <div key={index} className={`leading-relaxed break-all ${color}`}>
                      {log}
                    </div>
                  );
                })}
              </div>
            )}
            
            {geminiResult && (
              <div className="mt-3 pt-3 border-t border-slate-800/80">
                <span className="text-[11px] text-sky-400 font-semibold uppercase tracking-wider block mb-1">Parsed JSON Payload Output (from Gemini API):</span>
                <pre className="text-[11px] bg-slate-900/60 p-3 rounded-lg text-slate-300 overflow-x-auto font-mono">
                  {JSON.stringify(geminiResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
