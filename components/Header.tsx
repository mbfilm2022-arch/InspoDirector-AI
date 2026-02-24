// ============================================================
// components/Header.tsx
// ============================================================
import React from "react";

interface HeaderProps {
  showExport: boolean;
  onExportWord: () => void;
  onExportPDF: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  showExport,
  onExportWord,
  onExportPDF,
}) => (
  <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl no-print">
    <div className="container mx-auto px-4 h-20 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20">
          <i className="fas fa-clapperboard text-slate-900 text-xl"></i>
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tighter uppercase">
            導演我最行 加強版{" "}
            <span className="text-yellow-500">(InspoDirector AI)</span>
          </h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            導演我最行 · 專業分鏡系統
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {showExport ? (
          <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-700 shadow-inner">
            <button
              onClick={onExportPDF}
              className="group flex items-center gap-2 px-5 py-2.5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all"
              title="導出為 PDF (列印模式)"
            >
              <i className="fas fa-file-pdf text-red-500 group-hover:scale-110 transition-transform"></i>
              <span className="hidden sm:inline">Export PDF</span>
            </button>
            <div className="w-px h-5 bg-slate-700"></div>
            <button
              onClick={onExportWord}
              className="group flex items-center gap-2 px-5 py-2.5 hover:bg-blue-500/20 text-slate-300 hover:text-blue-400 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all"
              title="導出為 Word (包含圖片)"
            >
              <i className="fas fa-file-word text-blue-500 group-hover:scale-110 transition-transform"></i>
              <span className="hidden sm:inline">Export Word</span>
            </button>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-full text-[10px] font-bold text-slate-400">
            <i className="fas fa-bolt text-yellow-500 animate-pulse"></i> Gemini
            Pro Engine
          </div>
        )}
      </div>
    </div>
  </header>
);
