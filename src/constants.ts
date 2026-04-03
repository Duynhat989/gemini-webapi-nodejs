export const ENDPOINTS = {
  BASE: 'https://gemini.google.com',
  UPLOAD: 'https://content-push.googleapis.com/upload/',
  GENERATE: '/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate',
} as const;

export const HEADERS = {
  'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'X-Same-Domain': '1',
  'Origin': 'https://gemini.google.com',
  'Referer': 'https://gemini.google.com/',
} as const;

export enum Model {
  UNSPECIFIED = '',
  GEMINI_1_5_PRO = 'gemini-1.5-pro-latest',
  GEMINI_1_5_FLASH = 'gemini-1.5-flash-latest',
}

export enum AccountStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  BLOCKED = 'blocked',
}

export const DEFAULT_TIMEOUT = 45000;
export const STREAMING_FLAG_INDEX = 3;
export const GEM_FLAG_INDEX = 1;