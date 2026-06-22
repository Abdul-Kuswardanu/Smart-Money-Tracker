import React from "react";
import { Settings, CheckSquare, Info, ShieldAlert, Key, Globe, Database } from "lucide-react";

export function SetupGuide() {
  return (
    <div id="setup_guide_wrapper" className="max-w-4xl mx-auto space-y-8 text-left">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-blue-600" />
          Petunjuk Integrasi CodeIgniter 3
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Berikut adalah panduan langkah demi langkah untuk menerapkan kode MVC ("Smart Money Tracker") yang telah diproduksi ke dalam lingkungan server lokal PHP (seperti XAMPP, Laragon, MAMP atau VPS).
        </p>

        {/* Setup Steps Accordion/Boxes of Professional Polish Theme */}
        <div className="space-y-4">
          {/* Step 1 */}
          <div className="bg-slate-50/55 rounded-xl p-5 border border-slate-200/80 hover:bg-slate-50 transition-colors">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 shrink-0 flex items-center justify-center font-bold font-mono text-sm shadow-2xs">
                1
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-600" /> Import Tabel Basisdata MySQL
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                  Buat basis data baru bernama <code className="bg-slate-100 border border-slate-200 text-blue-700 px-1.5 py-0.5 rounded font-mono font-semibold">smart_money_tracker</code> di phpMyAdmin atau DBMS pilihan Anda, kemudian jalankan baris DDL SQL yang ada pada tab <strong>MySQL Schema DDL</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-50/55 rounded-xl p-5 border border-slate-200/80 hover:bg-slate-50 transition-colors">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 shrink-0 flex items-center justify-center font-bold font-mono text-sm shadow-2xs">
                2
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-blue-600" /> Konfigurasi Database Lokal PHP
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                  Edit file konfigurasi database CodeIgniter Anda yang berada di path file:
                  <br />
                  <code className="text-slate-700 font-mono text-[11px] block bg-slate-100 p-2.5 rounded border border-slate-200 my-2">
                    application/config/database.php
                  </code>
                  Masukkan parameter database mysql lokal Anda:
                </p>
                <pre className="text-xs font-mono text-slate-700 bg-slate-100 p-3 rounded-lg border border-slate-200 max-w-full overflow-x-auto leading-relaxed">
                  {`'hostname' => 'localhost',
'username' => 'root', // nama user XAMPP Anda
'password' => '',     // password mysql Anda
'database' => 'smart_money_tracker',`}
                </pre>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-50/55 rounded-xl p-5 border border-slate-200/80 hover:bg-slate-50 transition-colors">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 shrink-0 flex items-center justify-center font-bold font-mono text-sm shadow-2xs">
                3
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-600" /> Konfigurasi Base URL & Autoload CI3
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Buka file <code className="bg-slate-100 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-semibold">application/config/config.php</code> dan pasang url root proyek Anda, misalnya:
                </p>
                <code className="text-blue-700 font-mono text-[11px] block bg-slate-100 p-2.5 rounded border border-slate-200 my-2">
                  $config['base_url'] = 'http://localhost/smart-money-tracker/';
                </code>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Lalu, buka file <code className="bg-slate-100 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-semibold">application/config/autoload.php</code> agar library database, session, serta helper url termuat secara global:
                </p>
                <code className="text-slate-700 font-mono text-[11px] block bg-slate-100 p-2.5 rounded border border-slate-200 my-2">
                  {"$autoload['libraries'] = array('database', 'session');"}<br />
                  {"$autoload['helper'] = array('url');"}
                </code>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-50/55 rounded-xl p-5 border border-slate-200/80 hover:bg-slate-50 transition-colors">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 shrink-0 flex items-center justify-center font-bold font-mono text-sm shadow-2xs">
                4
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-2">
                  <Key className="w-4 h-4 text-blue-600" /> Mengatur API Key Gemini
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Edit controller <code className="bg-slate-100 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-semibold">application/controllers/Transaction.php</code> dan ganti nilai variable:
                </p>
                <code className="text-blue-700 font-mono text-[11px] block bg-slate-100 p-2.5 rounded border border-slate-200 my-2">
                  private $gemini_api_key = 'API_KEY_ANDA_DISINI';
                </code>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Anda bisa mendapatkan API Key Gemini secara bebas dan gratis melalui portal Google AI Studio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security notice styled in warm warning gold */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex gap-4 text-xs text-amber-800 font-medium">
        <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600" />
        <div>
          <h4 className="font-bold mb-1.5 text-amber-900">Peringatan Keamanan Kredensial (Best Practices)</h4>
          <p className="leading-relaxed text-amber-800/90">
            Jangan pernah meng-commit file PHP yang berisi kunci API Gemini secara mentah langsung ke repository Git publik (seperti GitHub). Sebagai alternatif aman di produksi, letakkan API Key ke dalam Environment Variables server web Apache/Nginx Anda, kemudian akses menggunakan fungsi <code className="font-mono text-[11px] bg-amber-100/80 px-1 py-0.5 rounded text-amber-950 font-bold border border-amber-200">getenv('GEMINI_API_KEY')</code> di PHP.
          </p>
        </div>
      </div>
    </div>
  );
}
