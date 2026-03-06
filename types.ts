export interface Scene {
  id: string;
  structure: string;
  sceneNumber: number;
  imagePrompt: string;
  klingPrompt: string; 
  cameraDirection: string;
  voiceover: string;
  estimatedDuration: number;
  notes: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
  isOptimizingCamera?: boolean;
  isOptimizingVO?: boolean;
  isOptimizingKling?: boolean;
  visualConsistencyTag?: string;
  // Shot List Technical Details
  shotType?: string;      // e.g., CU, MS, WS
  cameraAngle?: string;   // e.g., Low, High, Eye-level
  cameraMovement?: string; // e.g., Pan, Tilt, Zoom
  subjectAction?: string; // Detailed action description
}

export interface ScriptRequest {
  outline: string;
  refinedOutline?: string; // AI 優化後的創意大綱
  style: string;
  directorStyle: string; 
  duration: string;
  sceneCount: string; 
  structureType: string;
  tone: string; 
  targetAudience: string; 
  sketchStyle: string; 
  features: string[];
}

export interface SavedScript {
  id: string;
  user_id?: string;
  created_at: string;
  title: string;
  form_data: ScriptRequest;
  scenes: Scene[];
}
