export interface Task {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
  dueDate?: string;
}

export interface Note {
  id: string;
  content: string;
  category?: string;
  timestamp: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  groundingLinks?: { title: string; uri: string }[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TASKS = 'TASKS',
  NOTES = 'NOTES',
  FOCUS = 'FOCUS',
  ASSISTANT = 'ASSISTANT',
  CREATIVE = 'CREATIVE',
  LIVE = 'LIVE'
}

// Window augmentation for Veo API Key selection
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}