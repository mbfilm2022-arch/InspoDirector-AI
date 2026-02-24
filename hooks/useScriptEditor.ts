// ============================================================
// hooks/useScriptEditor.ts
// 集中管理所有腳本編輯邏輯，讓 App.tsx 保持簡潔
// ============================================================

import { useState, useCallback } from "react";
import { Scene, ScriptRequest } from "../types";
import {
  generateScript,
  generateSceneSketch,
  refineOutline,
} from "../geminiService";
import { VISUAL_STYLES, DIRECTORS, STRUCTURES, TONES, AUDIENCES, SKETCH_STYLES } from "../constants";

// ---- 預設表單資料 ----
export const DEFAULT_FORM: ScriptRequest = {
  outline: "",
  refinedOutline: "",
  style: VISUAL_STYLES[1],
  directorStyle: DIRECTORS[1],
  duration: "60",
  sceneCount: "6",
  structureType: STRUCTURES[1],
  tone: TONES[0],
  targetAudience: AUDIENCES[3],
  sketchStyle: SKETCH_STYLES[0].prompt,
  features: ["高潮點強調", "旁白主導"],
};

export function useScriptEditor() {
  const [step, setStep] = useState<1 | 2>(1);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ScriptRequest>(DEFAULT_FORM);

  // ---- Toast ----
  const [toast, setToast] = useState({ message: "", visible: false });
  const showToast = useCallback((msg: string) => {
    setToast({ message: msg, visible: true });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 2500);
  }, []);

  // ---- 單一欄位更新，避免每次都重寫整個物件 ----
  const updateForm = useCallback(
    <K extends keyof ScriptRequest>(field: K, value: ScriptRequest[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // ---- 功能標籤多選切換 ----
  const handleToggleFeature = useCallback((feature: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }));
  }, []);

  // ---- AI 大綱優化 ----
  const handleRefine = useCallback(async () => {
    if (!formData.outline.trim()) return;
    setIsRefining(true);
    setError(null);
    try {
      const refined = await refineOutline(
        formData.outline,
        formData.tone,
        formData.directorStyle
      );
      updateForm("refinedOutline", refined);
      showToast("大綱優化成功 ✨");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "未知錯誤";
      setError(`優化大綱時發生錯誤：${msg}`);
    } finally {
      setIsRefining(false);
    }
  }, [formData.outline, formData.tone, formData.directorStyle, updateForm, showToast]);

  // ---- 生成腳本 ----
  const handleGenerateScript = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateScript(formData);
      if (!result.length) throw new Error("API 回傳空結果，請稍後重試。");
      setScenes(result);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "未知錯誤";
      setError(`生成腳本失敗：${msg}`);
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  // ---- 生成單場景草圖（使用 functional updater 避免 stale closure）----
  const handleGenerateImage = useCallback(
    async (idx: number) => {
      // 防止重複觸發
      setScenes((prev) => {
        if (prev[idx]?.isGeneratingImage) return prev;
        const next = [...prev];
        next[idx] = { ...next[idx], isGeneratingImage: true };
        return next;
      });

      try {
        const scene = scenes[idx];
        const url = await generateSceneSketch(
          scene.imagePrompt,
          formData.sketchStyle,
          scene.visualConsistencyTag
        );
        setScenes((prev) => {
          const next = [...prev];
          next[idx] = { ...next[idx], imageUrl: url, isGeneratingImage: false };
          return next;
        });
      } catch (e) {
        setScenes((prev) => {
          const next = [...prev];
          next[idx] = { ...next[idx], isGeneratingImage: false };
          return next;
        });
        showToast("草圖生成失敗，請重試。");
      }
    },
    [scenes, formData.sketchStyle, showToast]
  );

  // ---- 場景欄位編輯 ----
  const onUpdateScene = useCallback(
    <K extends keyof Scene>(idx: number, field: K, val: Scene[K]) => {
      setScenes((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], [field]: val };
        return next;
      });
    },
    []
  );

  return {
    // state
    step,
    setStep,
    scenes,
    isLoading,
    isRefining,
    error,
    setError,
    formData,
    toast,
    // actions
    showToast,
    updateForm,
    handleToggleFeature,
    handleRefine,
    handleGenerateScript,
    handleGenerateImage,
    onUpdateScene,
  };
}
