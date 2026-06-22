import React, { useState } from "react";
import { Copy, Check, Database, FileCode, Cpu, Layout, FileText } from "lucide-react";
import { ci3Templates } from "../codeTemplates";
import { CodeTemplate } from "../types";

export function CodeExplorer() {
  const [activeTemplate, setActiveTemplate] = useState<CodeTemplate>(ci3Templates[0]);
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Database":
        return <Database className="w-5 h-5" />;
      case "FileCode":
        return <FileCode className="w-5 h-5" />;
      case "Cpu":
        return <Cpu className="w-5 h-5" />;
      case "Layout":
        return <Layout className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <div id="code_explorer_section" className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* File List Navigation Sidebar with Professional Polish Style */}
      <div className="lg:col-span-1 flex flex-col gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-3">
          Struktur MVC CodeIgniter 3
        </h3>
        {ci3Templates.map((template) => {
          const isActive = activeTemplate.filename === template.filename;
          return (
            <button
              id={`btn_${template.filename.replace(/\//g, '_')}`}
              key={template.filename}
              onClick={() => {
                setActiveTemplate(template);
                setCopied(false);
              }}
              className={`flex items-center gap-3 w-full p-3.5 rounded-xl text-left border transition-all duration-200 shadow-2xs ${
                isActive
                  ? "bg-blue-50 text-blue-700 border-blue-300 font-bold shadow-xs scale-[1.01]"
                  : "bg-white text-slate-700 hover:bg-slate-50 border-slate-200"
              }`}
            >
              <div className={`${isActive ? "text-blue-600" : "text-slate-400"}`}>
                {getIcon(template.icon)}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold truncate leading-none mb-1">
                  {template.name}
                </span>
                <span className="text-[10px] font-mono text-slate-400 truncate">
                  {template.filename}
                </span>
              </div>
            </button>
          );
        })}

        <div className="mt-4 p-4 rounded-xl bg-blue-50/40 border border-blue-100 text-[11px] text-slate-600 leading-relaxed shadow-3xs">
          <p className="font-extrabold text-blue-800 mb-1">💡 Tips Ekspor:</p>
          Anda dapat menemukan file-file PHP asli ini langsung di dalam struktur folder workspace ini! Silakan buka file explorer di bagian kiri editor.
        </div>
      </div>

      {/* Code Editor Preview Window with clean light frame and dark monospaced area */}
      <div className="lg:col-span-3 flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-md">
        {/* Editor Titlebar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 ml-2">
              {activeTemplate.filename}
            </span>
          </div>

          <button
            id="btn_copy_code"
            onClick={() => handleCopy(activeTemplate.code)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors border border-slate-200 shadow-3xs font-semibold select-none"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600 font-bold">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Salin Kode</span>
              </>
            )}
          </button>
        </div>

        {/* File Description Header */}
        <div className="px-5 py-3 bg-slate-50/50 border-b border-slate-150">
          <p className="text-xs text-slate-600">
            <span className="font-extrabold text-blue-600 mr-2">Deskripsi:</span>
            {activeTemplate.description}
          </p>
        </div>

        {/* Code Block Viewer */}
        <div id="code_viewer_pre_container" className="p-5 font-mono text-xs overflow-auto max-h-[580px] bg-slate-950">
          <pre className="text-slate-300 leading-relaxed whitespace-pre font-mono">
            <code>{activeTemplate.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
