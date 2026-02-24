// ============================================================
// components/SceneCard.tsx
// 單一場景卡片（顯示草圖 + 可編輯欄位 + Kling Prompt）
// ============================================================
import React, { useCallback } from "react";
import { Scene } from "../types";

interface SceneCardProps {
  scene: Scene;
  index: number;
  onGenerateImage: (idx: number) => void;
  onUpdateScene: <K extends keyof Scene>(idx: number, field: K, val: Scene[K]) => void;
  onCopyPrompt: (text: string) => void;
}

export const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  index,
  onGenerateImage,
  onUpdateScene,
  onCopyPrompt,
}) => {
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(scene.klingPrompt).then(() => {
      onCopyPrompt(scene.klingPrompt);
    });
  }, [scene.klingPrompt, onCopyPrompt]);

  return (
    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl transition-all hover:border-slate-700 group scene-card">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">

        {/* ---- 左側：圖像區 ---- */}
        <div className="lg:col-span-5 relative bg-slate-950 flex items-center justify-center border-r border-slate-800 scene-image-container">
          {scene.imageUrl ? (
            <img
              src={scene.imageUrl}
              className="w-full h-full object-cover"
              alt={`Scene ${scene.sceneNumber} storyboard`}
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center gap-6 p-10">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 group-hover:text-yellow-500/50 transition-colors">
                <i className="fas fa-image text-3xl"></i>
              </div>
              <button
                onClick={() => onGenerateImage(index)}
                disabled={scene.isGeneratingImage}
                className="px-8 py-3 bg-slate-900 border border-slate-700 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-yellow-500 hover:text-slate-950 hover:border-yellow-400 transition-all no-print disabled:opacity-60"
              >
                {scene.isGeneratingImage ? (
                  <>
                    <i className="fas fa-paint-brush animate-pulse mr-2" />
                    繪製中...
                  </>
                ) : (
                  "繪製分鏡草圖"
                )}
              </button>
            </div>
          )}

          {/* 標籤 */}
          <div className="absolute top-6 left-6 flex items-center gap-3">
            <div className="bg-yellow-500 px-4 py-1.5 rounded-full text-[10px] font-black text-slate-950 shadow-xl border border-yellow-400 uppercase tracking-tighter">
              Shot {scene.sceneNumber}
            </div>
            <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-bold text-slate-400 border border-slate-700 uppercase tracking-widest">
              {scene.estimatedDuration}s
            </div>
          </div>
        </div>

        {/* ---- 右側：內容編輯區 ---- */}
        <div className="lg:col-span-7 p-8 md:p-10 space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            {/* 導演鏡位指令 */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                <i className="fas fa-video text-blue-500"></i> 導演鏡位指令
              </label>
              <textarea
                className="w-full bg-slate-950/40 border border-slate-800/50 rounded-2xl p-4 text-slate-200 text-sm leading-relaxed outline-none focus:border-yellow-500/30 transition-all custom-scrollbar resize-none"
                rows={3}
                value={scene.cameraDirection}
                onChange={(e) =>
                  onUpdateScene(index, "cameraDirection", e.target.value)
                }
              />
            </div>

            {/* 旁白配音 */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                <i className="fas fa-microphone text-orange-500"></i> 旁白配音
                (VO)
              </label>
              <textarea
                className="w-full bg-slate-950/40 border border-slate-800/50 rounded-2xl p-4 text-slate-300 italic text-sm leading-relaxed outline-none focus:border-yellow-500/30 transition-all custom-scrollbar resize-none"
                rows={2}
                value={scene.voiceover}
                onChange={(e) =>
                  onUpdateScene(index, "voiceover", e.target.value)
                }
              />
            </div>
          </div>

          {/* ---- Kling Prompt 展示 ---- */}
          <div className="pt-6 border-t border-slate-800 no-print">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <i className="fas fa-robot text-purple-500"></i> Kling Video
                Prompt
              </span>
              <button
                onClick={handleCopy}
                className="text-[9px] font-black text-yellow-500/60 hover:text-yellow-500 transition-colors uppercase tracking-widest"
                aria-label="複製 Kling Prompt"
              >
                <i className="fas fa-copy mr-1"></i> Copy
              </button>
            </div>
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-[10px] text-slate-500 font-mono leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">
              {scene.klingPrompt}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
