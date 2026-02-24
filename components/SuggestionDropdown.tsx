// ============================================================
// components/SuggestionDropdown.tsx
// 通用下拉選單，支援分組標題（--- 開頭）自動禁用
// ============================================================
import React, { useState, useRef, useEffect, useCallback } from "react";

interface SuggestionDropdownProps {
  label: string;
  value: string;
  options: string[];
  onSelect: (val: string) => void;
}

export const SuggestionDropdown: React.FC<SuggestionDropdownProps> = ({
  label,
  value,
  options,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // 點擊外部關閉
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = useCallback(
    (opt: string) => {
      if (!opt.startsWith("---")) {
        onSelect(opt);
        setIsOpen(false);
      }
    },
    [onSelect]
  );

  return (
    <div className="space-y-2 relative" ref={ref}>
      <label className="block text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span> {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-left flex justify-between items-center hover:border-yellow-500/50 hover:bg-slate-900 transition-all focus:ring-1 focus:ring-yellow-500/50 outline-none"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate text-sm">{value}</span>
        <i
          className={`fas fa-chevron-down text-[10px] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        ></i>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-[100] w-full mt-2 max-h-60 overflow-y-auto bg-slate-900 border border-slate-700 rounded-xl shadow-2xl custom-scrollbar animate-fade-in"
        >
          {options.map((opt, i) => {
            const isHeader = opt.startsWith("---");
            return (
              <button
                key={`${opt}-${i}`}
                type="button"
                role="option"
                aria-selected={opt === value}
                disabled={isHeader}
                className={`w-full text-left px-4 py-3 text-sm transition-all ${
                  isHeader
                    ? "bg-slate-950 text-slate-600 font-bold border-b border-slate-800 cursor-default"
                    : "hover:bg-yellow-500/10 hover:text-yellow-500 text-slate-400"
                }`}
                onClick={() => handleSelect(opt)}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
