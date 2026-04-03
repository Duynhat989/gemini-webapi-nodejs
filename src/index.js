const { GeminiClient, ChatSessionImpl } = require('./client');
const types = require('./types');
const constants = require('./constants');
const exceptions = require('./exceptions');
const { GemMixin } = require('./components/GemMixin');
const { ResearchMixin } = require('./components/ResearchMixin');

module.exports = {
  GeminiClient,
  ChatSession: ChatSessionImpl, // Export ChatSessionImpl as ChatSession for compatibility
  ...types,
  ...constants,
  ...exceptions,
  GemMixin,
  ResearchMixin,
};