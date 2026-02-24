// ============================================================
// components/Toast.tsx
// ============================================================
import React from "react";

interface ToastProps {
  message: string;
  isVisible: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, isVisible }) => (
  <div
    className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 bg-slate-800 text-yellow-500 border border-yellow-500/30 rounded-full text-xs font-bold shadow-2xl transition-all duration-300 ${
      isVisible
        ? "translate-y-0 opacity-100"
        : "translate-y-10 opacity-0 pointer-events-none"
    }`}
  >
    <i className="fas fa-check-circle mr-2"></i> {message}
  </div>
);
