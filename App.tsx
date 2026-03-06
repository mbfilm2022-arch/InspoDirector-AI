
import React, { useState, useRef, useEffect } from 'react';
import { Scene, ScriptRequest, SavedScript } from './types';
import { generateScript, generateSceneSketch, refineOutline, refineCameraDirection, refineVoiceover, regenerateKlingPrompt } from './geminiService';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, AlignmentType, WidthType, ImageRun, VerticalAlign } from 'docx';
import { saveAs } from 'file-saver';
import { supabase } from './supabaseClient';
import { motion, AnimatePresence } from 'motion/react';
import RichTextEditor from './src/components/RichTextEditor';

// --- 專業影像資料庫 ---
const DIRECTORS = [
  "--- 視覺美學大師 ---",
  "魏斯·安德森 (Wes Anderson)：極致對稱、粉嫩色調、中心構圖",
  "王家衛 (Wong Kar-wai)：抽幀、光影破碎、旗袍美學、情緒流",
  "史丹利·庫柏力克 (Stanley Kubrick)：一點透視、冷冽秩序感、幾何構圖",
  "查克·史奈德 (Zack Snyder)：高反差、慢動作暴力美學、英雄氣概",
  "吉勒摩·戴托羅 (Guillermo del Toro)：奇幻怪物、暗黑童話、色彩冷暖對比",
  "--- 黑色與暴力美學 ---",
  "昆汀·塔倫提諾 (Quentin Tarantino)：非線性敘事、大量對白、暴力美學、腳部特寫",
  "馬丁·史柯西斯 (Martin Scorsese)：長鏡頭、幫派史詩、快速剪輯、快節奏對白",
  "大衛·芬奇 (David Fincher)：極致精準、數位美學、完美搖攝",
  "朴贊郁 (Park Chan-wook)：陰鬱復仇、極致構圖、符號化象絨",
  "蓋·瑞奇 (Guy Ritchie)：快節奏剪輯、多線敘事、英倫痞氣",
  "--- 心理與驚悚大師 ---",
  "亞佛烈德·希區考克 (Alfred Hitchcock)：懸念營造、心理恐懼、變焦鏡頭",
  "大衛·林區 (David Lynch)：超現實夢境、不安感、工業雜訊音效",
  "克里斯多福·諾蘭 (Christopher Nolan)：實體特效、時間概念、非線性、宏大場面",
  "丹尼·維勒納夫 (Denis Villeneuve)：巨物恐懼、極簡科幻、大氣層質感",
  "戴倫·艾洛諾夫斯基 (Darren Aronofsky)：心理壓抑、快速蒙太奇、感官特寫",
  "--- 寫實與人文主義 ---",
  "小津安二郎 (Yasujiro Ozu)：榻榻米視角(低角度)、靜止美學、家庭日常",
  "是枝裕和 (Hirokazu Kore-eda)：細膩日常、家庭羈絆、自然光影",
  "楊德昌 (Edward Yang)：都市疏離、長鏡頭剖析、理性思考",
  "侯孝賢 (Hou Hsiao-hsien)：定鏡、空鏡、自然光、長鏡頭、詩意消逝",
  "李安 (Ang Lee)：中西合璧、內斂情感、古典優雅、心理層次"
];

const VISUAL_STYLES = [
  "--- 經典與膠片 ---",
  "1. 經典黑白 (B&W)", "2. 懷舊復古 (Vintage/Retro)", "3. 褪色底片 (Faded Film)", "4. 柯達金 (Kodak Gold)", "5. 富士綠 (Fujifilm Look)",
  "--- 強烈視覺 ---",
  "6. 青橙色調 (Teal & Orange)", "7. 高飽和度 (Vibrant/Technicolor)", "8. 低飽和灰調 (Desaturated)", "9. 賽博龐克 (Cyberpunk Neon)", "10. 單色提取 (Sin City Style)",
  "--- 情緒與光影 ---",
  "11. 黑色電影 (Noir Shadow)", "12. 柔光夢幻 (Dreamy Soft)", "13. 顆粒質感 (Gritty Grain)", "14. 暖陽金輝 (Golden Hour)", "15. 冷調藍影 (Cold Blue)",
  "--- 當代美學 ---",
  "16. 極致簡約 (Minimalism White)", "17. 莫蘭迪色 (Morandi Palette)", "18. 糖粉色系 (Pastel Candy)", "19. 暗調氛圍 (Moody Dark)", "20. 泥土質感 (Earthy Tones)"
];

const STRUCTURES = [
  "--- 經典好萊塢 ---",
  "1. 三幕劇結構 (Three-Act)", "2. 英雄旅程 (Hero's Journey)", "3. 五幕劇結構 (Freatag's Pyramid)", "4. 救貓咪 (Save the Cat)",
  "--- 時間操作 ---",
  "5. 非線性敘事 (Non-linear)", "6. 倒敘法 (Flashback)", "7. 環形結構 (Circular)", "8. 循環時空 (Time Loop)", "9. 反向敘事 (Reverse Chronology)",
  "--- 多線並行 ---",
  "10. 交叉敘事 (Cross-cutting)", "11. 群戲結構 (Ensemble)", "12. 羅生門結構 (Multiple Perspectives)", "13. 分段式結構 (Anthology)",
  "--- 節奏與實驗 ---",
  "14. 意識流 (Stream of Consciousness)", "15. 慢電影結構 (Slow Cinema)", "16. 蒙太奇結構 (Montage)", "17. 實時敘事 (Real-time)",
  "--- 戲劇衝突 ---",
  "18. 雙線結構", "19. 嵌套式結構 (Framing Story)", "20. 麥高芬結構 (MacGuffin Driven)", "21. 懸疑解謎結構",
  "--- 商業與類型 ---",
  "22. 公路片結構", "23. 成長小說結構 (Coming-of-age)", "24. 雙男主/女主結構", "25. 動作冒險三階段",
  "--- 現代變革 ---",
  "26. 遊戲化結構", "27. 散文電影", "28. 仿紀錄片 (Mockumentary)", "29. 桌面影院 (Screenlife)", "30. 開放式結局結構",
  "--- 其他專用模式 ---",
  "31. 溫馨", "爆款短影音模式", "廣告宣傳模式", "影片架構", "專題報導模式", "紀錄片模式", "導演風格模式", "實驗片模式", "教學片模式", "訪談式", "分鏡圖風格", "解說式", "情境劇", "廣告短片", "Vlog 日誌", "挑戰/實驗", "數據可視化", "多線敘事"
];

const TONES = [
  "溫馨", "活潑", "可愛", "感性", "知性", "衝突", "對立", "幽默", "懸疑", "勵志", 
  "奇幻", "諷刺", "驚悚", "史詩", "實驗性", "哲學", "浪漫", "熱血", "黑暗", "輕鬆", "嚴肅"
];

const AUDIENCES = [
  "兒童", "青少年", "學生", "上班族", "專業菁英", "意見領袖", "退休族", "老年", 
  "幼兒", "學齡前兒童", "中小學生", "大學生", "新創業者", "科技愛好者", "藝術創作者", 
  "家庭主婦/夫", "環保人士", "健康意識者", "旅遊愛好者", "美食家", "遊戲玩家", 
  "健身族", "寵物飼主", "財經投資者", "歷史愛好者", "科幻迷", "文藝青年", 
  "時尚追隨者", "農民", "軍人", "公務員", "企業"
];

const FEATURES = [
  "章節轉場", "快節奏敘事剪輯", "寫實模式", "科幻模式", "資訊圖表穿插", 
  "快速剪輯蒙太奇", "互動式元素", "時間加速/慢放", "反轉結局", "高潮點強調", 
  "情境鋪陳", "第一人稱視角", "劇情模式", "誇張模式", "帶貨模式", "直播模式", 
  "背景音樂引導情緒", "旁白主導", "分割畫面敘事", "色彩心理學運用", 
  "開放式結局", "訪談形式", "魔法模式", "動態文字動畫", "慢動作特寫", 
  "靜態圖像動態化", "沉浸式音效", "人物弧光描繪", "呼應式開場/結尾"
];

const SKETCH_STYLES = [
  { id: 'pencil', label: '鉛筆線稿', prompt: 'rough pencil sketch, storyboard art, hand-drawn, graphite lines' },
  { id: 'charcoal', label: '炭筆質感', prompt: 'charcoal drawing, expressive strokes, high contrast, storyboard art' },
  { id: 'watercolor', label: '水彩分鏡', prompt: 'watercolor painting, soft washes, storyboard art, artistic' },
  { id: 'digital', label: '數位彩繪', prompt: '數位彩繪, digital painting, clean colors, concept art, storyboard illustration' },
  { id: '2d_anime', label: '2D動畫', prompt: '2D anime style, clean lines, cel shaded, high quality animation frame' },
  { id: 'realistic', label: '真人寫實', prompt: 'Photorealistic cinematic photography, 8k, highly detailed, movie still' },
  { id: 'asian_realistic', label: '亞洲真人', prompt: 'Realistic cinematic photography, featuring Asian characters, 8k, highly detailed, movie still' }
];

// --- 工具組件 ---

const INITIAL_FORM_DATA: ScriptRequest = {
  outline: '',
  refinedOutline: '',
  style: VISUAL_STYLES[1],
  directorStyle: DIRECTORS[1],
  duration: '60',
  sceneCount: '6',
  structureType: STRUCTURES[1],
  tone: TONES[0],
  targetAudience: AUDIENCES[3],
  sketchStyle: SKETCH_STYLES[0].prompt,
  features: ['高潮點強調', '旁白主導']
};

 const Header = ({ 
  showExport, 
  onExportWord, 
  onExportPDF,
  onOpenHistory,
  onNewProject,
  onSaveAll,
  user,
  onSignIn,
  onSignOut,
  currentStep,
  setStep,
}: { 
  showExport: boolean; 
  onExportWord: () => void; 
  onExportPDF: () => void;
  onOpenHistory: () => void;
  onNewProject: () => void;
  onSaveAll: () => void;
  user: any;
  onSignIn: () => void;
  onSignOut: () => void;
  currentStep: number;
  setStep: (step: number) => void;
}) => (
  <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl no-print">
    <div className="container mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20 shrink-0">
          <i className="fas fa-clapperboard text-slate-900 text-lg md:text-xl"></i>
        </div>
        <div className="cursor-pointer hidden sm:block" onClick={() => setStep(1)}>
          <h1 className="text-base md:text-lg font-black text-white tracking-tighter uppercase leading-none">
            導演我最行 <span className="text-yellow-500">AI</span>
          </h1>
          <p className="text-[8px] md:text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">電影級工作流</p>
        </div>
      </div>

      {/* Center: Navigation Toggle */}
      <div className="flex bg-slate-900/80 p-1 rounded-xl border border-slate-800 shadow-inner">
        <button 
          onClick={() => setStep(1)}
          className={`px-3 md:px-6 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${currentStep === 1 ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <i className="fas fa-pen-nib"></i>
          <span className="hidden md:inline">編輯器</span>
        </button>
        <button 
          onClick={() => setStep(2)}
          className={`px-3 md:px-6 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${currentStep === 2 ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <i className="fas fa-eye"></i>
          <span className="hidden md:inline">分鏡腳本</span>
        </button>
        <button 
          onClick={() => setStep(3)}
          className={`px-3 md:px-6 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${currentStep === 3 ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <i className="fas fa-list-ol"></i>
          <span className="hidden md:inline">拍攝清單</span>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Save All */}
        <button 
          onClick={onSaveAll}
          className="h-9 md:h-10 px-3 md:px-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-slate-950 transition-all flex items-center gap-2"
          title="儲存所有數據"
        >
          <i className="fas fa-save"></i>
          <span className="hidden sm:inline">儲存</span>
        </button>

        {/* New Project */}
        <button 
          onClick={onNewProject}
          className="h-9 md:h-10 px-3 md:px-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-yellow-500 hover:text-slate-950 transition-all flex items-center gap-2"
          title="新專案"
        >
          <i className="fas fa-plus"></i>
          <span className="hidden sm:inline">新專案</span>
        </button>

        {/* History */}
        <button 
          onClick={onOpenHistory}
          className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-yellow-500 rounded-xl border border-slate-800 transition-all"
          title="歷史紀錄"
        >
          <i className="fas fa-history text-sm md:text-base"></i>
        </button>

        {/* Export Dropdown */}
        {showExport && (
          <div className="relative group">
            <button className="h-9 md:h-10 px-3 md:px-4 bg-slate-900/80 border border-slate-800 text-slate-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-yellow-500/50 transition-all flex items-center gap-2">
              <i className="fas fa-download text-yellow-500"></i>
              <span className="hidden sm:inline">匯出</span>
              <i className="fas fa-chevron-down text-[8px] opacity-50"></i>
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              <button 
                onClick={onExportPDF}
                className="w-full px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:bg-yellow-500/10 hover:text-yellow-500 flex items-center gap-3 border-b border-slate-800"
              >
                <i className="fas fa-file-pdf text-red-500"></i> 匯出 PDF
              </button>
              <button 
                onClick={onExportWord}
                className="w-full px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:bg-yellow-500/10 hover:text-yellow-500 flex items-center gap-3"
              >
                <i className="fas fa-file-word text-blue-500"></i> 匯出 Word
              </button>
            </div>
          </div>
        )}

        {/* User */}
        <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block"></div>
        {user ? (
          <button 
            onClick={onSignOut}
            className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-slate-900/80 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded-xl border border-slate-800 transition-all"
            title={user.email}
          >
            <i className="fas fa-sign-out-alt text-sm md:text-base"></i>
          </button>
        ) : (
          <button 
            onClick={onSignIn}
            className="px-3 md:px-5 h-9 md:h-10 bg-yellow-500 text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-yellow-500/20 hover:brightness-110 transition-all"
          >
            登入
          </button>
        )}
      </div>
    </div>
  </header>
);

const Toast = ({ message, isVisible }: { message: string, isVisible: boolean }) => (
  <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 bg-slate-800 text-yellow-500 border border-yellow-500/30 rounded-full text-xs font-bold shadow-2xl transition-all duration-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
    <i className="fas fa-check-circle mr-2"></i> {message}
  </div>
);

const SuggestionDropdown = ({ label, value, options, onSelect }: { label: string, value: string, options: string[], onSelect: (val: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="space-y-2 relative" ref={ref}>
      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span> {label}
      </label>
      <button 
        type="button" 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-left flex justify-between items-center hover:border-yellow-500/50 hover:bg-slate-900 transition-all focus:ring-1 focus:ring-yellow-500/50 outline-none"
      >
        <span className="truncate text-sm">{value}</span>
        <i className={`fas fa-chevron-down text-[10px] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>
      {isOpen && (
        <div className="absolute z-[100] w-full mt-2 max-h-60 overflow-y-auto bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-xl shadow-2xl custom-scrollbar animate-fade-in">
          {options.map((opt, i) => (
            <button 
              key={`${opt}-${i}`} 
              type="button" 
              disabled={opt.startsWith('---')} 
              className={`w-full text-left px-4 py-3 text-sm transition-all ${opt.startsWith('---') ? 'bg-slate-950/80 text-slate-600 font-bold border-b border-slate-800 cursor-default' : 'hover:bg-yellow-500/10 hover:text-yellow-500 text-slate-400'}`} 
              onClick={() => { if (!opt.startsWith('---')) { onSelect(opt); setIsOpen(false); } }}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// --- 主應用 ---

export default function App() {
  const [step, setStep] = useState(1);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const [history, setHistory] = useState<SavedScript[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectIdea, setNewProjectIdea] = useState('');
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [currentScriptId, setCurrentScriptId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ScriptRequest>(INITIAL_FORM_DATA);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadHistory();
    } else {
      setHistory([]);
      // Load from local storage if not logged in
      const localData = localStorage.getItem('script_history');
      if (localData) {
        try {
          setHistory(JSON.parse(localData));
        } catch (e) {
          console.error("Failed to parse local history:", e);
        }
      }
    }
  }, [user]);

  const showToast = (msg: string) => {
    setToast({ message: msg, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 2000);
  };

  const safeSaveToLocalStorage = (key: string, data: SavedScript[]) => {
    let currentData = [...data];
    let success = false;
    let attempts = 0;
    const maxAttempts = 20;

    while (!success && attempts < maxAttempts) {
      try {
        localStorage.setItem(key, JSON.stringify(currentData));
        success = true;
      } catch (e) {
        attempts++;
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
          console.warn(`Local storage quota exceeded (attempt ${attempts}). Clearing old data...`);
          
          let imageRemoved = false;
          for (let i = currentData.length - 1; i >= 0; i--) {
            const hasImages = currentData[i].scenes.some(s => s.imageUrl);
            if (hasImages) {
              currentData[i] = {
                ...currentData[i],
                scenes: currentData[i].scenes.map(s => ({ ...s, imageUrl: undefined }))
              };
              imageRemoved = true;
              break; 
            }
          }

          if (!imageRemoved) {
            if (currentData.length > 1) {
              currentData.pop();
            } else {
              break;
            }
          }
        } else {
          console.error("Failed to save to local storage:", e);
          break;
        }
      }
    }

    if (!success) {
      showToast("儲存空間已滿，請登入以同步至雲端");
    } else if (attempts > 0) {
      setHistory(currentData);
      showToast("已自動清理舊資料以釋放空間");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setIsAuthLoading(true);
    try {
      const { error } = authMode === 'signin' 
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
      
      if (error) throw error;
      setAuthMode(null);
      setEmail('');
      setPassword('');
      showToast(authMode === 'signin' ? "登入成功" : "註冊成功，請檢查信箱驗證");
    } catch (e: any) {
      alert(e.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    showToast("已登出");
  };

  const loadHistory = async () => {
    // Load from localStorage first as a quick cache/fallback
    const localData = localStorage.getItem('script_history');
    if (localData) {
      try {
        setHistory(JSON.parse(localData));
      } catch (e) {
        console.error("Failed to parse local history:", e);
      }
    }

    if (!supabase || !user) {
      console.warn("Supabase not configured or user not logged in. Using local storage only.");
      return;
    }

    try {
      const { data, error } = await supabase
        .from('scripts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      if (data) {
        setHistory(data);
        // Sync to localStorage
        safeSaveToLocalStorage('script_history', data);
      }
    } catch (e) {
      console.error("Failed to load history from Supabase:", e);
    }
  };

  const saveScriptToSupabase = async (newScenes: Scene[]) => {
    const newEntry: SavedScript = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      title: formData.outline.substring(0, 30) + (formData.outline.length > 30 ? '...' : ''),
      form_data: formData,
      scenes: newScenes
    };

    // Always save to localStorage
    const updatedHistory = [newEntry, ...history];
    setHistory(updatedHistory);
    safeSaveToLocalStorage('script_history', updatedHistory);

    if (!supabase || !user) return;

    try {
      const { error } = await supabase
        .from('scripts')
        .insert([{
          id: newEntry.id,
          user_id: user.id,
          title: newEntry.title,
          form_data: newEntry.form_data,
          scenes: newEntry.scenes
        }]);
      
      if (error) throw error;
    } catch (e) {
      console.error("Failed to save script to Supabase:", e);
    }
  };

  const handleSaveAll = async () => {
    if (scenes.length === 0 && !formData.outline) {
      showToast("沒有可儲存的內容");
      return;
    }

    const scriptTitle = formData.outline.substring(0, 30) + (formData.outline.length > 30 ? '...' : '');
    
    if (currentScriptId) {
      // Update existing script
      const updatedHistory = history.map(item => {
        if (item.id === currentScriptId) {
          return {
            ...item,
            title: scriptTitle || item.title,
            form_data: formData,
            scenes: scenes
          };
        }
        return item;
      });
      
      setHistory(updatedHistory);
      safeSaveToLocalStorage('script_history', updatedHistory);
      
      if (supabase && user) {
        try {
          const { error } = await supabase
            .from('scripts')
            .update({
              title: scriptTitle,
              form_data: formData,
              scenes: scenes
            })
            .eq('id', currentScriptId);
          
          if (error) throw error;
        } catch (e) {
          console.error("Failed to update script in Supabase:", e);
        }
      }
      showToast("已儲存所有變更");
    } else {
      // Create new script
      const newId = crypto.randomUUID();
      const newEntry: SavedScript = {
        id: newId,
        created_at: new Date().toISOString(),
        title: scriptTitle || "未命名專案",
        form_data: formData,
        scenes: scenes
      };

      const updatedHistory = [newEntry, ...history];
      setHistory(updatedHistory);
      safeSaveToLocalStorage('script_history', updatedHistory);
      setCurrentScriptId(newId);

      if (supabase && user) {
        try {
          const { error } = await supabase
            .from('scripts')
            .insert([{
              id: newEntry.id,
              user_id: user.id,
              title: newEntry.title,
              form_data: newEntry.form_data,
              scenes: newEntry.scenes
            }]);
          
          if (error) throw error;
        } catch (e) {
          console.error("Failed to save new script to Supabase:", e);
        }
      }
      showToast("已儲存為新專案");
    }
  };

  const handleDeleteScript = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeleteConfirmationId(id);
  };

  const executeDelete = async () => {
    if (!deleteConfirmationId) return;
    const id = deleteConfirmationId;
    
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    safeSaveToLocalStorage('script_history', updatedHistory);

    if (supabase && user) {
      try {
        const { error } = await supabase
          .from('scripts')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id);
        
        if (error) throw error;
        showToast("腳本已刪除");
      } catch (e) {
        console.error("Failed to delete script from Supabase:", e);
        showToast("刪除失敗");
      }
    } else {
      showToast("腳本已刪除");
    }
    setDeleteConfirmationId(null);
  };

  const loadSavedScript = (saved: SavedScript) => {
    setFormData(saved.form_data);
    setCurrentScriptId(saved.id);
    // Ensure all scenes have IDs (for backward compatibility)
    const scenesWithIds = saved.scenes.map(s => ({
      ...s,
      id: s.id || crypto.randomUUID()
    }));
    setScenes(scenesWithIds);
    setStep(2);
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast("已載入歷史腳本");
  };

  const handleNewProject = () => {
    if (scenes.length > 0) {
      setIsNewProjectModalOpen(true);
    } else {
      setIsNewProjectModalOpen(true);
    }
  };

  const confirmNewProject = () => {
    setFormData({
      ...INITIAL_FORM_DATA,
      outline: newProjectIdea
    });
    setScenes([]);
    setCurrentScriptId(null);
    setStep(1);
    setIsNewProjectModalOpen(false);
    setNewProjectIdea('');
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast("已開啟新專案");
  };

  const handleRefine = async () => {
    if (!formData.outline) return;
    setIsRefining(true);
    try {
      const refined = await refineOutline(formData.outline, formData.tone, formData.directorStyle);
      setFormData(prev => ({ ...prev, refinedOutline: refined }));
      showToast("大綱優化成功");
    } catch (e) {
      alert("優化大綱時發生錯誤，請稍後再試。");
    } finally {
      setIsRefining(false);
    }
  };

  const handleToggleFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature) 
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const handleGenerateScript = async () => {
    setIsLoading(true);
    try {
      const result = await generateScript(formData);
      const scenesWithIds = result.map(s => ({
        ...s,
        id: crypto.randomUUID()
      }));
      setScenes(scenesWithIds);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await saveScriptToSupabase(scenesWithIds);
    } catch (e) {
      alert("生成腳本失敗，請確認 API 狀態。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateImage = async (idx: number) => {
    if (scenes[idx].isGeneratingImage) return;
    const nextScenes = [...scenes];
    nextScenes[idx].isGeneratingImage = true;
    setScenes(nextScenes);

    try {
      const url = await generateSceneSketch(
        scenes[idx].imagePrompt, 
        formData.sketchStyle, 
        scenes[idx].visualConsistencyTag
      );
      const updated = [...scenes];
      updated[idx].imageUrl = url;
      updated[idx].isGeneratingImage = false;
      setScenes(updated);
    } catch (e) {
      const updated = [...scenes];
      updated[idx].isGeneratingImage = false;
      setScenes(updated);
      alert("草圖生成失敗。");
    }
  };

  const handleRefineCamera = async (idx: number) => {
    if (scenes[idx].isOptimizingCamera) return;
    const next = [...scenes];
    next[idx].isOptimizingCamera = true;
    setScenes(next);

    try {
      const refined = await refineCameraDirection(scenes[idx].cameraDirection, formData.directorStyle);
      const updated = [...scenes];
      updated[idx].cameraDirection = refined;
      updated[idx].isOptimizingCamera = false;
      setScenes(updated);
      showToast("鏡位指令優化成功");
    } catch (e) {
      const updated = [...scenes];
      updated[idx].isOptimizingCamera = false;
      setScenes(updated);
      alert("優化失敗");
    }
  };

  const handleRefineVO = async (idx: number) => {
    if (scenes[idx].isOptimizingVO) return;
    const next = [...scenes];
    next[idx].isOptimizingVO = true;
    setScenes(next);

    try {
      const refined = await refineVoiceover(scenes[idx].voiceover, formData.tone);
      const updated = [...scenes];
      updated[idx].voiceover = refined;
      updated[idx].isOptimizingVO = false;
      setScenes(updated);
      showToast("旁白優化成功");
    } catch (e) {
      const updated = [...scenes];
      updated[idx].isOptimizingVO = false;
      setScenes(updated);
      alert("優化失敗");
    }
  };

  const handleUpdateKling = async (idx: number) => {
    if (scenes[idx].isOptimizingKling) return;
    const next = [...scenes];
    next[idx].isOptimizingKling = true;
    setScenes(next);

    try {
      const prompt = await regenerateKlingPrompt(scenes[idx].cameraDirection, scenes[idx].voiceover, formData.style);
      const updated = [...scenes];
      updated[idx].klingPrompt = prompt;
      updated[idx].isOptimizingKling = false;
      setScenes(updated);
      showToast("Kling 提示詞已更新");
    } catch (e) {
      const updated = [...scenes];
      updated[idx].isOptimizingKling = false;
      setScenes(updated);
      alert("更新失敗");
    }
  };

  const onUpdateScene = (idx: number, field: keyof Scene, val: any) => {
    const next = [...scenes];
    (next[idx] as any)[field] = val;
    setScenes(next);
  };

  const exportPDF = () => {
    showToast("正在啟動 PDF 導出...");
    setTimeout(() => {
        window.print();
    }, 500);
  };

  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const exportDocx = async () => {
    try {
      showToast("正在準備 Word 檔案...");
      
      const dataUrlToBuffer = (dataUrl: string) => {
        try {
          const base64 = dataUrl.split(',')[1];
          if (!base64) return null;
          const binaryString = atob(base64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          return bytes;
        } catch (err) {
          console.error("Error converting image:", err);
          return null;
        }
      };

      const tableRows = [
        new TableRow({
          children: [
            new TableCell({ 
                shading: { fill: "f3f4f6" },
                children: [new Paragraph({ children: [new TextRun({ text: "鏡頭", bold: true, color: "111827" })], alignment: AlignmentType.CENTER })] 
            }),
            new TableCell({ 
                shading: { fill: "f3f4f6" },
                children: [new Paragraph({ children: [new TextRun({ text: "分鏡參考圖 (AI 草圖)", bold: true, color: "111827" })], alignment: AlignmentType.CENTER })] 
            }),
            new TableCell({ 
                shading: { fill: "f3f4f6" },
                children: [new Paragraph({ children: [new TextRun({ text: "內容詳情 (劇本細節)", bold: true, color: "111827" })], alignment: AlignmentType.CENTER })] 
            }),
          ],
        }),
      ];

      for (const s of scenes) {
        const imageData = s.imageUrl ? dataUrlToBuffer(s.imageUrl) : null;
        const imageCellContent = imageData ? [
          new Paragraph({
            children: [
              new ImageRun({
                data: imageData,
                transformation: { width: 300, height: 169 },
              } as any),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 200 }
          }),
        ] : [new Paragraph({ text: "[尚未繪製分鏡圖]", alignment: AlignmentType.CENTER, spacing: { before: 200, after: 200 } })];

        tableRows.push(new TableRow({
          children: [
            new TableCell({ 
                width: { size: 10, type: WidthType.PERCENTAGE }, 
                verticalAlign: VerticalAlign.CENTER,
                children: [new Paragraph({ text: `${s.sceneNumber}`, alignment: AlignmentType.CENTER })] 
            }),
            new TableCell({ 
                width: { size: 45, type: WidthType.PERCENTAGE }, 
                verticalAlign: VerticalAlign.CENTER,
                children: imageCellContent 
            }),
            new TableCell({ 
              width: { size: 45, type: WidthType.PERCENTAGE }, 
              verticalAlign: VerticalAlign.CENTER,
              children: [
                new Paragraph({ children: [new TextRun({ text: "鏡位指令 (導演指令):", bold: true, size: 20, color: "3b82f6" })], spacing: { after: 100 } }),
                new Paragraph({ text: stripHtml(s.cameraDirection) || "", spacing: { after: 200 } }),
                new Paragraph({ children: [new TextRun({ text: "旁白 (配音):", bold: true, size: 20, color: "f97316" })], spacing: { after: 100 } }),
                new Paragraph({ children: [new TextRun({ text: stripHtml(s.voiceover) || "(無台詞)", italics: true, color: "4b5563" })] }),
                new Paragraph({ children: [new TextRun({ text: `預計時長: ${s.estimatedDuration} 秒`, size: 16, color: "9ca3af" })], spacing: { before: 200 } }),
              ],
              margins: { top: 200, bottom: 200, left: 200, right: 200 }
            }),
          ],
        }));
      }

      const doc = new Document({
        sections: [{
          children: [
            new Paragraph({ 
                children: [new TextRun({ text: "導演我最行 加強版 App (InspoDirector AI)", bold: true, size: 36 })], 
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 }
            }),
            new Paragraph({ 
                children: [new TextRun({ text: "專業拍攝分鏡腳本", bold: true, size: 24, color: "6b7280" })], 
                alignment: AlignmentType.CENTER,
                spacing: { after: 600 }
            }),
            new Paragraph({ 
                children: [new TextRun({ text: "專案概況", bold: true, size: 28 })],
                spacing: { after: 200 }
            }),
            new Paragraph({ 
                children: [
                    new TextRun({ text: "導演風格: ", bold: true }),
                    new TextRun({ text: formData.directorStyle }),
                ],
                spacing: { after: 100 }
            }),
            new Paragraph({ 
                children: [
                    new TextRun({ text: "視覺色調: ", bold: true }),
                    new TextRun({ text: formData.style }),
                ],
                spacing: { after: 100 }
            }),
            new Paragraph({ 
                children: [
                    new TextRun({ text: "劇本大綱: ", bold: true }),
                    new TextRun({ text: formData.refinedOutline || formData.outline }),
                ],
                spacing: { after: 600 }
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: tableRows,
            }),
          ],
        }],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `InspoDirector_Script_${Date.now()}.docx`);
      showToast("Word 導出成功");
    } catch (e) {
      console.error("Export Error:", e);
      alert("導出 Word 失敗，請確認是否所有分鏡圖已正確生成。");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-20 selection:bg-yellow-500/30">
      <Header 
        showExport={step === 2} 
        onExportWord={exportDocx} 
        onExportPDF={exportPDF}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onNewProject={handleNewProject}
        onSaveAll={handleSaveAll}
        user={user}
        onSignIn={() => setAuthMode('signin')}
        onSignOut={handleSignOut}
        currentStep={step}
        setStep={setStep}
      />
      <Toast message={toast.message} isVisible={toast.visible} />

      <AnimatePresence>
        {authMode && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthMode(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-2xl space-y-8"
              >
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tighter uppercase">
                    {authMode === 'signin' ? '歡迎回來' : '加入工作室'}
                  </h3>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                    {authMode === 'signin' ? '登入以同步您的腳本' : '建立帳號以儲存您的作品'}
                  </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">電子郵件地址</label>
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-slate-200 outline-none focus:border-yellow-500/50 transition-all"
                        placeholder="director@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">密碼</label>
                      <input 
                        type="password" 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-slate-200 outline-none focus:border-yellow-500/50 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={isAuthLoading}
                    className="w-full py-4 bg-yellow-500 text-slate-950 font-black rounded-2xl shadow-lg shadow-yellow-500/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {isAuthLoading ? <i className="fas fa-circle-notch animate-spin"></i> : (authMode === 'signin' ? '登入' : '註冊')}
                  </button>
                </form>

                <div className="text-center pt-4">
                  <button 
                    onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                    className="text-[10px] font-black text-slate-500 hover:text-yellow-500 uppercase tracking-widest transition-colors"
                  >
                    {authMode === 'signin' ? "還沒有帳號？立即註冊" : "已經有帳號了？立即登入"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}

        {isHistoryOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] no-print"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 z-[101] shadow-2xl no-print flex flex-col"
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-black text-white tracking-tighter uppercase">腳本 <span className="text-yellow-500">歷史紀錄</span></h3>
                <button onClick={() => setIsHistoryOpen(false)} className="w-10 h-10 rounded-full hover:bg-slate-800 flex items-center justify-center transition-colors">
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="text-center py-20 text-slate-600">
                    <i className="fas fa-folder-open text-4xl mb-4 block opacity-20"></i>
                    <p className="text-xs font-bold uppercase tracking-widest">尚無歷史紀錄</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => loadSavedScript(item)}
                      className="p-4 bg-slate-950/50 border border-slate-800 rounded-2xl hover:border-yellow-500/50 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={(e) => handleDeleteScript(e, item.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-700 hover:text-red-500 hover:bg-red-500/10 transition-all no-print"
                            title="刪除腳本"
                          >
                            <i className="fas fa-trash-alt text-[10px]"></i>
                          </button>
                          <i className="fas fa-chevron-right text-[10px] text-slate-700 group-hover:text-yellow-500 transition-colors"></i>
                        </div>
                      </div>
                      <h4 className="text-sm font-bold text-slate-200 mb-1 line-clamp-1">{item.title}</h4>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {item.scenes.length} 鏡頭 · {item.form_data.directorStyle.split('：')[0]}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}

        {isNewProjectModalOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewProjectModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-2xl space-y-8"
            >
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-black text-white tracking-tighter uppercase">開始新專案</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">請輸入您的初步構想或主題</p>
              </div>
              
              <div className="space-y-4">
                <textarea
                  autoFocus
                  placeholder="例如：一個關於未來台北的賽博龐克愛情故事..."
                  className="w-full h-40 bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-slate-200 outline-none focus:border-yellow-500/50 transition-all resize-none"
                  value={newProjectIdea}
                  onChange={(e) => setNewProjectIdea(e.target.value)}
                />
                {scenes.length > 0 && (
                  <p className="text-red-500/60 text-[10px] font-bold uppercase tracking-widest text-center">
                    <i className="fas fa-exclamation-triangle mr-1"></i> 注意：目前的進度將會遺失
                  </p>
                )}
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="flex-1 py-4 bg-slate-800 text-slate-300 font-black rounded-2xl text-[11px] uppercase tracking-widest hover:bg-slate-700 transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={confirmNewProject}
                  disabled={!newProjectIdea.trim()}
                  className="flex-1 py-4 bg-yellow-500 text-slate-950 font-black rounded-2xl text-[11px] uppercase tracking-widest shadow-lg shadow-yellow-500/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-30"
                >
                  建立專案
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {deleteConfirmationId && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmationId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-[2rem] p-8 shadow-2xl text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto">
                <i className="fas fa-exclamation-triangle text-2xl"></i>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-white tracking-tighter uppercase">確認刪除腳本？</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-relaxed">
                  此動作將永久移除該腳本，<br/>且無法復原。
                </p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeleteConfirmationId(null)}
                  className="flex-1 py-3 bg-slate-800 text-slate-300 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-700 transition-all"
                >
                  取消
                </button>
                <button 
                  onClick={executeDelete}
                  className="flex-1 py-3 bg-red-500 text-white font-black rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-red-500/20 hover:brightness-110 transition-all"
                >
                  確認刪除
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <main className="container mx-auto px-4 py-10 max-w-6xl">
        {step === 1 ? (
          <div className="animate-fade-in space-y-10">
            {/* Hero Header */}
            <div className="text-center space-y-6 py-8">
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
                使用 <span className="text-yellow-500">導演我最行</span> 打造下一部大作
              </h1>
              <p className="text-slate-400 text-base md:text-lg max-w-3xl mx-auto font-medium leading-relaxed opacity-80">
                專業級影片製作輔助系統。只需輸入核心創意，AI 將為您規劃從劇本分鏡到 Kling AI 提示詞的所有專業細節。
              </p>
            </div>

            {/* 輸入區域 */}
            <section className="bg-slate-900/40 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] border border-slate-800 shadow-2xl space-y-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 blur-[100px] -z-10 group-hover:bg-yellow-500/10 transition-colors duration-700"></div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <label className="text-2xl font-black text-white flex items-center gap-3 tracking-tighter">
                      <i className="fas fa-magic text-yellow-500 text-xl"></i> 影片創意核心
                    </label>
                    <p className="text-slate-500 text-xs font-medium">輸入您的初步構想，讓 AI 為您擴展細節。</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={handleRefine}
                    disabled={isRefining || !formData.outline}
                    className="group relative px-5 py-2 bg-yellow-500/10 text-yellow-500 rounded-full text-[11px] font-black border border-yellow-500/20 hover:bg-yellow-500 hover:text-slate-950 transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    {isRefining ? <i className="fas fa-circle-notch animate-spin mr-2"></i> : <i className="fas fa-wand-magic-sparkles mr-2 group-hover:rotate-12 transition-transform"></i>}
                    {formData.refinedOutline ? "再次優化 (動態刷新)" : "AI 創意優化"}
                  </button>
                </div>
                <textarea
                  required
                  placeholder="例如：一個關於未來台北的賽博龐克愛情故事，主角是一位修理老舊機器人的工程師..."
                  className="w-full h-36 bg-slate-900/80 border border-slate-700 rounded-3xl px-6 py-5 text-slate-200 text-base leading-relaxed outline-none focus:ring-1 focus:ring-yellow-500/50 focus:border-yellow-500/30 shadow-inner transition-all placeholder:text-slate-700 hover:border-slate-600"
                  value={formData.outline}
                  onChange={(e) => setFormData({ ...formData, outline: e.target.value })}
                />
                
                {formData.refinedOutline && (
                  <div className="p-7 bg-slate-950/50 border border-yellow-500/10 rounded-3xl animate-fade-in relative group/ref">
                    <div className="absolute top-4 right-4 text-[9px] font-black text-yellow-500/40 uppercase tracking-widest">AI 優化大綱</div>
                    <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-medium">{formData.refinedOutline}</div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Core Settings */}
                <div className="lg:col-span-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SuggestionDropdown label="導演視覺風格" value={formData.directorStyle} options={DIRECTORS} onSelect={(v) => setFormData({...formData, directorStyle: v})} />
                    <SuggestionDropdown label="影像色調風格" value={formData.style} options={VISUAL_STYLES} onSelect={(v) => setFormData({...formData, style: v})} />
                    <SuggestionDropdown label="影片結構模式" value={formData.structureType} options={STRUCTURES} onSelect={(v) => setFormData({...formData, structureType: v})} />
                    <SuggestionDropdown label="故事調性" value={formData.tone} options={TONES} onSelect={(v) => setFormData({...formData, tone: v})} />
                  </div>

                  <div className="space-y-4">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">專業製作選項 (複選)</label>
                    <div className="flex flex-wrap gap-2.5 p-4 bg-slate-950/40 border border-slate-800 rounded-3xl">
                      {FEATURES.map(f => (
                        <button 
                          key={f} 
                          type="button" 
                          onClick={() => handleToggleFeature(f)} 
                          className={`px-4 py-2 rounded-full text-[10px] font-black border transition-all duration-300 ${formData.features.includes(f) ? 'bg-yellow-500 text-slate-950 border-yellow-400 shadow-lg shadow-yellow-500/20' : 'bg-slate-900/80 text-slate-500 border-slate-800 hover:border-slate-600'}`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Production Specs */}
                <div className="lg:col-span-4 space-y-6 bg-slate-950/30 p-6 rounded-[2rem] border border-slate-800/50">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">製作規格</h4>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">鏡頭數量</label>
                    <input type="number" min="1" max="30" className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:ring-1 focus:ring-yellow-500/50" value={formData.sceneCount} onChange={(e) => setFormData({ ...formData, sceneCount: e.target.value })} />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">預計總時長 (秒)</label>
                    <input type="number" min="1" className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 outline-none focus:ring-1 focus:ring-yellow-500/50 hover:border-slate-600 transition-colors" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
                  </div>

                  <SuggestionDropdown 
                    label="分鏡預覽風格" 
                    value={SKETCH_STYLES.find(s => s.prompt === formData.sketchStyle)?.label || ''} 
                    options={SKETCH_STYLES.map(s => s.label)} 
                    onSelect={(label) => {
                      const style = SKETCH_STYLES.find(s => s.label === label);
                      if (style) setFormData({ ...formData, sketchStyle: style.prompt });
                    }} 
                  />

                  <SuggestionDropdown label="訴求對象" value={formData.targetAudience} options={AUDIENCES} onSelect={(v) => setFormData({...formData, targetAudience: v})} />
                </div>
              </div>

              <button 
                onClick={handleGenerateScript} 
                disabled={isLoading || !formData.outline} 
                className="group w-full py-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-950 font-black rounded-3xl flex items-center justify-center gap-4 text-xl shadow-2xl active:scale-[0.98] disabled:opacity-30 disabled:pointer-events-none transition-all hover:brightness-110"
              >
                {isLoading ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-clapperboard group-hover:scale-110 transition-transform"></i>}
                {isLoading ? "大師深度模擬中..." : "開始製作專業分鏡腳本"}
              </button>
            </section>
          </div>
        ) : step === 2 ? (
          <div className="animate-fade-in space-y-10">
            {/* 控制項 */}
            <div className="flex flex-col md:flex-row justify-between items-center no-print gap-6 bg-slate-900/40 backdrop-blur-xl p-6 rounded-[2rem] border border-slate-800 shadow-xl">
                <div className="space-y-1">
                  <h2 className="text-xl font-black text-white tracking-tighter uppercase">分鏡 <span className="text-yellow-500">腳本</span></h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">導演風格：{formData.directorStyle.split('：')[0]}</p>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">分鏡風格：{SKETCH_STYLES.find(s => s.prompt === formData.sketchStyle)?.label || '自定義'}</p>
                  </div>
                </div>
               <div className="flex items-center gap-3">
                 <button 
                   onClick={() => setStep(1)} 
                   className="px-5 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 text-slate-400 hover:text-slate-200"
                 >
                   <i className="fas fa-edit"></i> 編輯大綱
                 </button>
                 <button 
                   onClick={() => {
                     const newScene: Scene = {
                       id: crypto.randomUUID(),
                       sceneNumber: scenes.length + 1,
                       cameraDirection: '新鏡頭指令...',
                       voiceover: '新旁白內容...',
                       estimatedDuration: 5,
                       imagePrompt: '描述新鏡頭的畫面...',
                       klingPrompt: '',
                       structure: '',
                       notes: ''
                     };
                     setScenes([...scenes, newScene]);
                     showToast("已新增空白鏡頭");
                   }} 
                   className="px-5 py-2 bg-yellow-500 text-slate-950 rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-yellow-500/20"
                 >
                   <i className="fas fa-plus"></i> 新增鏡頭
                 </button>
               </div>
            </div>

            {/* 腳本列表 */}
            <div className="space-y-6">
              {scenes.map((s, i) => (
                <div key={s.id} className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl transition-all hover:border-slate-700 group scene-card">
                  <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">
                    <div className="lg:col-span-5 relative bg-slate-950 flex items-center justify-center border-r border-slate-800 scene-image-container">
                      {s.imageUrl ? (
                        <img src={s.imageUrl} className="w-full h-full object-cover" alt={`Scene ${s.sceneNumber}`} />
                      ) : (
                        <div className="flex flex-col items-center gap-6 p-10">
                           <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-slate-700 group-hover:text-yellow-500/50 transition-colors">
                             <i className="fas fa-image text-3xl"></i>
                           </div>
                           <button 
                             onClick={() => handleGenerateImage(i)} 
                             disabled={s.isGeneratingImage} 
                             className="px-8 py-3 bg-slate-900 border border-slate-700 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-yellow-500 hover:text-slate-950 hover:border-yellow-400 transition-all no-print"
                           >
                             {s.isGeneratingImage ? <><i className="fas fa-paint-brush animate-pulse mr-2"></i>繪製中...</> : "繪製分鏡草圖"}
                           </button>
                        </div>
                      )}
                      <div className="absolute top-6 left-6 flex items-center gap-3">
                        <div className="bg-yellow-500 px-4 py-1.5 rounded-full text-[10px] font-black text-slate-950 shadow-xl border border-yellow-400 uppercase tracking-tighter">鏡頭 {s.sceneNumber}</div>
                        <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-bold text-slate-400 border border-slate-700 uppercase tracking-widest">{s.estimatedDuration}秒</div>
                      </div>
                    </div>
                    <div className="lg:col-span-7 p-8 md:p-10 space-y-8 flex flex-col justify-between">
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                              <i className="fas fa-video text-blue-500"></i> 導演鏡位指令
                            </label>
                            <button 
                              onClick={() => handleRefineCamera(i)}
                              disabled={s.isOptimizingCamera}
                              className="text-[9px] font-black text-blue-500/60 hover:text-blue-400 transition-all uppercase tracking-widest flex items-center gap-1.5 no-print"
                            >
                              {s.isOptimizingCamera ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                              AI 優化
                            </button>
                          </div>
                          <RichTextEditor 
                            value={s.cameraDirection} 
                            onChange={(val) => onUpdateScene(i, 'cameraDirection', val)}
                            placeholder="輸入鏡位指令..."
                          />
                        </div>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex items-center gap-2">
                              <i className="fas fa-microphone text-orange-500"></i> 旁白配音 (VO)
                            </label>
                            <button 
                              onClick={() => handleRefineVO(i)}
                              disabled={s.isOptimizingVO}
                              className="text-[9px] font-black text-orange-500/60 hover:text-orange-400 transition-all uppercase tracking-widest flex items-center gap-1.5 no-print"
                            >
                              {s.isOptimizingVO ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                              AI 優化
                            </button>
                          </div>
                          <RichTextEditor 
                            value={s.voiceover} 
                            onChange={(val) => onUpdateScene(i, 'voiceover', val)}
                            placeholder="輸入旁白內容..."
                            className="italic"
                          />
                        </div>
                      </div>
                      
                      <div className="pt-6 border-t border-slate-800 no-print">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                            <i className="fas fa-robot text-purple-500"></i> Kling Video Prompt
                          </span>
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => handleUpdateKling(i)}
                              disabled={s.isOptimizingKling}
                              className="text-[9px] font-black text-purple-500/60 hover:text-purple-400 transition-all uppercase tracking-widest flex items-center gap-1.5"
                            >
                              {s.isOptimizingKling ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-sync-alt"></i>}
                              依內容更新
                            </button>
                            <button onClick={() => { navigator.clipboard.writeText(s.klingPrompt); showToast("提示詞已複製"); }} className="text-[9px] font-black text-yellow-500/60 hover:text-yellow-500 transition-colors uppercase tracking-widest">
                              <i className="fas fa-copy mr-1"></i> 複製
                            </button>
                          </div>
                        </div>
                        <textarea 
                          className="w-full bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-[10px] text-slate-500 font-mono leading-relaxed outline-none focus:border-yellow-500/30 transition-all custom-scrollbar" 
                          rows={3}
                          value={s.klingPrompt}
                          onChange={(e) => onUpdateScene(i, 'klingPrompt', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="py-20 text-center no-print space-y-4">
               <h4 className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">導演我最行 加強版 App (InspoDirector AI) 腳本結束</h4>
               <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="px-8 py-3 rounded-full border border-slate-800 text-[10px] font-bold text-slate-500 hover:text-yellow-500 hover:border-yellow-500/30 transition-all uppercase tracking-widest">
                 <i className="fas fa-arrow-up mr-2"></i> 回到頂部
               </button>
            </div>
          </div>
        ) : (
          <div className="animate-fade-in space-y-10">
            {/* Step 3: Shot List */}
            <div className="flex flex-col md:flex-row justify-between items-center no-print gap-6 bg-slate-900/40 backdrop-blur-xl p-6 rounded-[2rem] border border-slate-800 shadow-xl">
                <div className="space-y-1">
                  <h2 className="text-xl font-black text-white tracking-tighter uppercase">拍攝 <span className="text-yellow-500">清單 (Shot List)</span></h2>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">整理與細化每個鏡頭的技術細節</p>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setStep(2)} 
                    className="px-5 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 text-slate-400 hover:text-slate-200"
                  >
                    <i className="fas fa-arrow-left"></i> 返回分鏡
                  </button>
                </div>
            </div>

            <div className="overflow-x-auto bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[2rem] shadow-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">鏡號</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">鏡別 (Shot Type)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">角度 (Angle)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">運動 (Movement)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">主體動作 (Action)</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">時長</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {scenes.map((s, i) => (
                    <tr key={s.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-5">
                        <span className="w-8 h-8 flex items-center justify-center bg-yellow-500 text-slate-950 rounded-lg text-xs font-black">{s.sceneNumber}</span>
                      </td>
                      <td className="px-6 py-5">
                        <input 
                          type="text" 
                          className="bg-transparent border-none text-slate-200 text-sm focus:ring-0 w-full placeholder:text-slate-700 outline-none" 
                          value={s.shotType || ''} 
                          onChange={(e) => onUpdateScene(i, 'shotType', e.target.value)}
                          placeholder="如: CU, MS..."
                        />
                      </td>
                      <td className="px-6 py-5">
                        <input 
                          type="text" 
                          className="bg-transparent border-none text-slate-200 text-sm focus:ring-0 w-full placeholder:text-slate-700 outline-none" 
                          value={s.cameraAngle || ''} 
                          onChange={(e) => onUpdateScene(i, 'cameraAngle', e.target.value)}
                          placeholder="如: Low Angle..."
                        />
                      </td>
                      <td className="px-6 py-5">
                        <input 
                          type="text" 
                          className="bg-transparent border-none text-slate-200 text-sm focus:ring-0 w-full placeholder:text-slate-700 outline-none" 
                          value={s.cameraMovement || ''} 
                          onChange={(e) => onUpdateScene(i, 'cameraMovement', e.target.value)}
                          placeholder="如: Pan, Tilt..."
                        />
                      </td>
                      <td className="px-6 py-5">
                        <textarea 
                          className="bg-transparent border-none text-slate-200 text-sm focus:ring-0 w-full placeholder:text-slate-700 resize-none custom-scrollbar outline-none" 
                          rows={2}
                          value={s.subjectAction || ''} 
                          onChange={(e) => onUpdateScene(i, 'subjectAction', e.target.value)}
                          placeholder="描述主體動作..."
                        />
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" 
                            className="bg-transparent border-none text-slate-200 text-sm focus:ring-0 w-12 text-center outline-none" 
                            value={s.estimatedDuration} 
                            onChange={(e) => onUpdateScene(i, 'estimatedDuration', parseInt(e.target.value) || 0)}
                          />
                          <span className="text-[10px] font-bold text-slate-600 uppercase">秒</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="py-10 text-center no-print">
               <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.4em]">拍攝清單模式 - 點擊文字即可直接編輯</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
