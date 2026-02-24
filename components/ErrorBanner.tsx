// ============================================================
// components/ErrorBanner.tsx
// 統一的錯誤訊息顯示元件
// ============================================================
import React from "react";

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  onDismiss,
}) => (
  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 text-sm animate-fade-in">
    <i className="fas fa-triangle-exclamation mt-0.5 flex-shrink-0"></i>
    <span className="flex-1">{message}</span>
    <button
      type="button"
      onClick={onDismiss}
      className="text-red-400/60 hover:text-red-400 transition-colors"
      aria-label="關閉錯誤訊息"
    >
      <i className="fas fa-xmark"></i>
    </button>
  </div>
);
