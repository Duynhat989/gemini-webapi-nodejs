const ENDPOINTS = {
  BASE: 'https://gemini.google.com',
  UPLOAD: 'https://content-push.googleapis.com/upload/',
  GENERATE: '/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate',
};

const HEADERS = {
  'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'X-Same-Domain': '1',
  'Origin': 'https://gemini.google.com',
  'Referer': 'https://gemini.google.com/',
};

const Model = {
  UNSPECIFIED: '',
  GEMINI_1_5_PRO: 'gemini-1.5-pro-latest',
  GEMINI_1_5_FLASH: 'gemini-1.5-flash-latest',
};

const AccountStatus = {
  AVAILABLE: 'available',
  BUSY: 'busy',
  BLOCKED: 'blocked',
};

const DEFAULT_TIMEOUT = 45000;
const STREAMING_FLAG_INDEX = 3;
const GEM_FLAG_INDEX = 1;

module.exports = {
  ENDPOINTS,
  HEADERS,
  Model,
  AccountStatus,
  DEFAULT_TIMEOUT,
  STREAMING_FLAG_INDEX,
  GEM_FLAG_INDEX,
};