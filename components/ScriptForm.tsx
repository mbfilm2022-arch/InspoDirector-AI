// ============================================================
// components/ScriptForm.tsx
// Step 1：腳本設定表單（大綱 → 生成）
// ============================================================
import React from "react";
import { ScriptRequest } from "../types";
import {
  DIRECTORS,
  VISUAL_STYLES,
  STRUCTURES,
  TONES,
  AUDIENCES,
  FEATURES,
  SKETCH_STYLES,
} from "../constants";
import { SuggestionDropdown } from "./SuggestionDropdown";
import { ErrorBanner } from "./ErrorBanner";

interface ScriptFormProps {
  formData: ScriptRequest;
  isLoading: boolean;
  isRefining: boolean;
  error: string | null;
  onDismissError: () => void;
  onUpdateForm: <K extends keyof ScriptRequest>(
    field: K,
    value: ScriptRequest[K]
  ) => void;
  onToggleFeature: (feature: string) => void;
  onRefine: () => void;
  onGenerate: () => void;
}

export const ScriptForm: React.FC<ScriptFormProps> = ({
  formData,
  isLoading,
  isRefining,
  error,
  onDismissError,
  onUpdateForm,
  onToggleFeature,
  onRefine,
  onGenerate,
}) => {
  return (
    <div className="animate-fade-in space-y-10">
      <section className="bg-slate-900/40 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] border border-slate-800 shadow-2xl space-y-10 relative overflow-hidden group">
        {/* 裝飾光暈 */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 blur-[100px] -z-10 group-hover:bg-yellow-500/10 transition-colors duration-700" />

        {/* 錯誤提示 */}
        {error && <ErrorBanner message={error} onDismiss={onDismissError} />}

        {/* ---- 大綱輸入區 ---- */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <label className="text-2xl font-black text-white flex items-center gap-3 tracking-tighter">
                <i className="fas fa-magic text-yellow-500 text-xl"></i>{" "}
                影片創意核心
              </label>
              <p className="text-slate-500 text-xs font-medium">
                輸入您的初步構想，讓 AI 為您擴展細節。
              </p>
            </div>
            <button
              type="button"
              onClick={onRefine}
              disabled={isRefining || !formData.outline.trim()}
              className="group relative px-5 py-2 bg-yellow-500/10 text-yellow-500 rounded-full text-[11px] font-black border border-yellow-500/20 hover:bg-yellow-500 hover:text-slate-950 transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
            >
              {isRefining ? (
                <i className="fas fa-circle-notch animate-spin mr-2" />
              ) : (
                <i className="fas fa-wand-magic-sparkles mr-2 group-hover:rotate-12 transition-transform" />
              )}
              {formData.refinedOutline ? "再次優化 (動態刷新)" : "AI 創意優化"}
            </button>
          </div>

          <textarea
            required
            placeholder="例如：一個關於未來台北的賽博龐克愛情故事，主角是一位修理老舊機器人的工程師..."
            className="w-full h-36 bg-slate-950/60 border border-slate-800 rounded-3xl px-6 py-5 text-slate-200 text-base leading-relaxed outline-none focus:ring-1 focus:ring-yellow-500/50 focus:border-yellow-500/30 shadow-inner transition-all placeholder:text-slate-700"
            value={formData.outline}
            onChange={(e) => onUpdateForm("outline", e.target.value)}
          />

          {formData.refinedOutline && (
            <div className="p-7 bg-slate-950/50 border border-yellow-500/10 rounded-3xl animate-fade-in relative">
              <div className="absolute top-4 right-4 text-[9px] font-black text-yellow-500/40 uppercase tracking-widest">
                AI Refined Outline
              </div>
              <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {formData.refinedOutline}
              </div>
            </div>
          )}
        </div>

        {/* ---- 視覺 / 風格設定 ---- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <SuggestionDropdown
            label="導演視覺風格"
            value={formData.directorStyle}
            options={DIRECTORS}
            onSelect={(v) => onUpdateForm("directorStyle", v)}
          />
          <SuggestionDropdown
            label="影像色調風格"
            value={formData.style}
            options={VISUAL_STYLES}
            onSelect={(v) => onUpdateForm("style", v)}
          />
          <SuggestionDropdown
            label="影片結構模式"
            value={formData.structureType}
            options={STRUCTURES}
            onSelect={(v) => onUpdateForm("structureType", v)}
          />

          {/* 鏡頭數量 */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
              鏡頭數量
            </label>
            <input
              type="number"
              min="1"
              max="30"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:ring-1 focus:ring-yellow-500/50"
              value={formData.sceneCount}
              onChange={(e) => onUpdateForm("sceneCount", e.target.value)}
            />
          </div>

          {/* 預計總時長 */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
              預計總時長 (秒)
            </label>
            <input
              type="number"
              min="1"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:ring-1 focus:ring-yellow-500/50"
              value={formData.duration}
              onChange={(e) => onUpdateForm("duration", e.target.value)}
            />
          </div>

          <SuggestionDropdown
            label="故事調性"
            value={formData.tone}
            options={TONES}
            onSelect={(v) => onUpdateForm("tone", v)}
          />
        </div>

        {/* ---- 訴求對象 ---- */}
        <div className="space-y-2">
          <SuggestionDropdown
            label="訴求對象"
            value={formData.targetAudience}
            options={AUDIENCES}
            onSelect={(v) => onUpdateForm("targetAudience", v)}
          />
        </div>

        {/* ---- 草圖風格選擇 ---- */}
        <div className="space-y-3">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
            分鏡草圖風格
          </label>
          <div className="flex flex-wrap gap-3">
            {SKETCH_STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onUpdateForm("sketchStyle", s.prompt)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black border transition-all duration-200 ${
                  formData.sketchStyle === s.prompt
                    ? "bg-yellow-500 text-slate-950 border-yellow-400 shadow-lg shadow-yellow-500/20"
                    : "bg-slate-900/60 text-slate-400 border-slate-700 hover:border-slate-500"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* ---- 專業製作選項（複選） ---- */}
        <div className="space-y-4">
          <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            專業製作選項 (複選)
          </label>
          <div className="flex flex-wrap gap-2.5 max-h-48 overflow-y-auto p-4 bg-slate-950/40 border border-slate-800 rounded-3xl custom-scrollbar">
            {FEATURES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onToggleFeature(f)}
                className={`px-4 py-2 rounded-full text-[10px] font-black border transition-all duration-300 ${
                  formData.features.includes(f)
                    ? "bg-yellow-500 text-slate-950 border-yellow-400 shadow-lg shadow-yellow-500/20"
                    : "bg-slate-900/60 text-slate-500 border-slate-800 hover:border-slate-600"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* ---- 生成按鈕 ---- */}
        <button
          onClick={onGenerate}
          disabled={isLoading || !formData.outline.trim()}
          className="group w-full py-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-950 font-black rounded-3xl flex items-center justify-center gap-4 text-xl shadow-2xl active:scale-[0.98] disabled:opacity-30 disabled:pointer-events-none transition-all hover:brightness-110"
        >
          {isLoading ? (
            <i className="fas fa-circle-notch animate-spin" />
          ) : (
            <i className="fas fa-clapperboard group-hover:scale-110 transition-transform" />
          )}
          {isLoading ? "大師深度模擬中..." : "開始製作專業分鏡腳本"}
        </button>
      </section>
    </div>
  );
};
