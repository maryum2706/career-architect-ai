export enum EditorTab {
  HTML = 'HTML',
  CSS = 'CSS',
  JS = 'JS'
}

export interface CodeState {
  html: string;
  css: string;
  js: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface LayoutConfig {
  showSidebar: boolean;
  previewWidth: number; // Percentage
}