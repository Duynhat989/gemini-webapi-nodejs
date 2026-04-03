export interface AvailableModel {
  name: string;
  displayName: string;
  description?: string;
}

export interface Candidate {
  text: string;
  finishReason?: string;
}

export interface ChatHistory {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface ChatInfo {
  id: string;
  title: string;
  created: Date;
}

export interface ModelOutput {
  text: string;
  candidates: Candidate[];
  images?: string[];
  usageInfo?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}

export interface GeneratedImage {
  url: string;
  alt: string;
}

export interface WebImage {
  url: string;
  alt: string;
}

export interface RPCData {
  [key: string]: any;
}

export interface ChatTurn {
  user: string;
  model: string;
}

export interface DeepResearchPlan {
  query: string;
  steps: string[];
  sources: string[];
}

export interface Gem {
  id: string;
  name: string;
  description?: string;
}