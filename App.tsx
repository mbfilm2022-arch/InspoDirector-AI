// ============================================================
// App.tsx  ── 主應用入口（只負責編排，邏輯已移至 hooks/）
// ============================================================
import React, { useCallback } from "react";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  AlignmentType,
  WidthType,
  ImageRun,
  VerticalAlign,
} from "docx";
import saveAs from "file-saver";

import { useScriptEditor } from "./hooks/useScriptEditor";
import { Header } from "./components/Header";
import { Toast } from "./components/Toast";
import { ScriptForm } from "./components/ScriptForm";
import { SceneCard } from "./components/SceneCard";

// ---- docx 輔助函式（轉換 data-URL → Uint8Array）----
function dataUrlToBuffer(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default function App() {
  const {
    step,
    setStep,
    scenes,
    isLoading,
    isRefining,
    error,
    setError,
    formData,
    toast,
    showToast,
    updateForm,
    handleToggleFeature,
    handleRefine,
    handleGenerateScript,
    handleGenerateImage,
    onUpdateScene,
  } = useScriptEditor();

  // ---- PDF 匯出（使用瀏覽器列印）----
  const exportPDF = useCallback(() => {
    showToast("正在啟動 PDF 導出...");
    setTimeout(() => window.print(), 500);
  }, [showToast]);

  // ---- Word 匯出 ----
  const exportDocx = useCallback(async () => {
    try {
      const tableRows = [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: "f3f4f6" },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: "鏡頭", bold: true, color: "111827" })],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
            new TableCell({
              shading: { fill: "f3f4f6" },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: "分鏡參考圖 (AI Sketch)", bold: true, color: "111827" })],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
            new TableCell({
              shading: { fill: "f3f4f6" },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: "內容詳情 (Script Details)", bold: true, color: "111827" })],
                  alignment: AlignmentType.CENTER,
                }),
              ],
            }),
          ],
        }),
      ];

      for (const s of scenes) {
        const imageCellContent = s.imageUrl
          ? [
              new Paragraph({
                children: [
                  new ImageRun({
                    data: dataUrlToBuffer(s.imageUrl),
                    transformation: { width: 300, height: 169 },
                  } as any),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 200, after: 200 },
              }),
            ]
          : [
              new Paragraph({
                text: "[尚未繪製分鏡圖]",
                alignment: AlignmentType.CENTER,
                spacing: { before: 200, after: 200 },
              }),
            ];

        tableRows.push(
          new TableRow({
            children: [
              new TableCell({
                width: { size: 10, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    text: `${s.sceneNumber}`,
                    alignment: AlignmentType.CENTER,
                  }),
                ],
              }),
              new TableCell({
                width: { size: 45, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                children: imageCellContent,
              }),
              new TableCell({
                width: { size: 45, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                margins: { top: 200, bottom: 200, left: 200, right: 200 },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: "鏡位指令 (Director Instructions):",
                        bold: true,
                        size: 20,
                        color: "3b82f6",
                      }),
                    ],
                    spacing: { after: 100 },
                  }),
                  new Paragraph({
                    text: s.cameraDirection,
                    spacing: { after: 200 },
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: "旁白 (Voiceover):",
                        bold: true,
                        size: 20,
                        color: "f97316",
                      }),
                    ],
                    spacing: { after: 100 },
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: s.voiceover || "(無台詞)",
                        italics: true,
                        color: "4b5563",
                      }),
                    ],
                  }),
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `預計時長: ${s.estimatedDuration} 秒`,
                        size: 16,
                        color: "9ca3af",
                      }),
                    ],
                    spacing: { before: 200 },
                  }),
                ],
              }),
            ],
          })
        );
      }

      const doc = new Document({
        sections: [
          {
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "導演我最行 加強版 App (InspoDirector AI)",
                    bold: true,
                    size: 36,
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: "專業拍攝分鏡腳本 / Production Storyboard",
                    bold: true,
                    size: 24,
                    color: "6b7280",
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 600 },
              }),
              new Paragraph({
                children: [new TextRun({ text: "專案概況", bold: true, size: 28 })],
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "導演風格: ", bold: true }),
                  new TextRun({ text: formData.directorStyle }),
                ],
                spacing: { after: 100 },
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "視覺色調: ", bold: true }),
                  new TextRun({ text: formData.style }),
                ],
                spacing: { after: 100 },
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: "劇本大綱: ", bold: true }),
                  new TextRun({
                    text: formData.refinedOutline || formData.outline,
                  }),
                ],
                spacing: { after: 600 },
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: tableRows,
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `InspoDirector_Script_${Date.now()}.docx`);
      showToast("Word 導出成功 📄");
    } catch (e) {
      console.error("DOCX export error:", e);
      showToast("導出 Word 失敗，請確認分鏡圖是否正確生成。");
    }
  }, [scenes, formData, showToast]);

  // ---- 複製 Kling Prompt ----
  const handleCopyPrompt = useCallback(() => {
    showToast("Prompt 已複製 ✓");
  }, [showToast]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 selection:bg-yellow-500/30">
      <Header
        showExport={step === 2}
        onExportWord={exportDocx}
        onExportPDF={exportPDF}
      />
      <Toast message={toast.message} isVisible={toast.visible} />

      <main className="container mx-auto px-4 py-10 max-w-6xl">
        {step === 1 ? (
          <ScriptForm
            formData={formData}
            isLoading={isLoading}
            isRefining={isRefining}
            error={error}
            onDismissError={() => setError(null)}
            onUpdateForm={updateForm}
            onToggleFeature={handleToggleFeature}
            onRefine={handleRefine}
            onGenerate={handleGenerateScript}
          />
        ) : (
          <div className="animate-fade-in space-y-10">
            {/* ---- 頂部控制列 ---- */}
            <div className="flex flex-col md:flex-row justify-between items-center no-print gap-6 bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border border-slate-800 shadow-xl">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-white tracking-tighter uppercase">
                  Production{" "}
                  <span className="text-yellow-500">Preview</span>
                </h2>
                <p className="text-slate-500 text-xs font-medium">
                  風格模擬: {formData.directorStyle.split("：")[0]}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-2.5 bg-slate-900 border border-slate-700 rounded-2xl text-[11px] font-black uppercase hover:bg-slate-800 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-rotate-left"></i> 重新規劃
                </button>
              </div>
            </div>

            {/* ---- 場景列表 ---- */}
            <div className="space-y-6">
              {scenes.map((scene, i) => (
                <SceneCard
                  key={`scene-${scene.sceneNumber}-${i}`}
                  scene={scene}
                  index={i}
                  onGenerateImage={handleGenerateImage}
                  onUpdateScene={onUpdateScene}
                  onCopyPrompt={handleCopyPrompt}
                />
              ))}
            </div>

            {/* ---- 頁腳 ---- */}
            <div className="py-20 text-center no-print space-y-4">
              <h4 className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">
                InspoDirector AI · End of Script
              </h4>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="px-8 py-3 rounded-full border border-slate-800 text-[10px] font-bold text-slate-500 hover:text-yellow-500 hover:border-yellow-500/30 transition-all uppercase tracking-widest"
              >
                <i className="fas fa-arrow-up mr-2"></i> Back to Top
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
