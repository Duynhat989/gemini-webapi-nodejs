const axios = require('axios');
const path = require('path');
const fs = require('fs');

const { ModelOutput, AvailableModel, ChatHistory, ChatInfo, Gem } = require('./types');
const { Model, AccountStatus, DEFAULT_TIMEOUT } = require('./constants');
const { GeminiError, AuthError, TimeoutError } = require('./exceptions');
const { getAccessToken } = require('./utils/getAccessToken');
const { uploadFile } = require('./utils/uploadFile');
const { parseResponse } = require('./utils/parseResponse');
const { GemMixin } = require('./components/GemMixin');
const { ResearchMixin } = require('./components/ResearchMixin');

// ChatSession interface removed - using JSDoc instead

class GeminiClient extends GemMixin {
  secure1psid;
  secure1psidts;
  proxy;
  session;
  accessToken;
  buildLabel;
  sessionId;
  language = 'en';
  pushId;
  timeout = DEFAULT_TIMEOUT;
  verbose = false;
  accountStatus = AccountStatus.AVAILABLE;

  constructor(secure1psid, secure1psidts, proxy) {
    super();
    this.secure1psid = secure1psid;
    this.secure1psidts = secure1psidts;
    this.proxy = proxy;
  }

  async init(options = {}) {
    this.timeout = options.timeout || DEFAULT_TIMEOUT;
    this.verbose = options.verbose || false;

    try {
      const cookies = {};
      if (this.secure1psid) {
        cookies['__Secure-1PSID'] = this.secure1psid;
      }
      if (this.secure1psidts) {
        cookies['__Secure-1PSIDTS'] = this.secure1psidts;
      }

      const tokenResult = await getAccessToken(cookies, this.proxy, this.verbose);

      this.session = tokenResult.session;
      this.accessToken = tokenResult.accessToken;
      this.buildLabel = tokenResult.buildLabel;
      this.sessionId = tokenResult.sessionId;
      this.language = tokenResult.language;
      this.pushId = tokenResult.pushId;

      if (this.verbose) {
        console.log('Gemini client initialized successfully');
      }
    } catch (error) {
      throw new AuthError(`Initialization failed: ${error.message}`);
    }
  }

  async generateContent(prompt, options = {}) {
    if (!this.session || !this.accessToken) {
      throw new AuthError('Client not initialized');
    }

    if (!prompt.trim()) {
      throw new GeminiError('Prompt cannot be empty');
    }

    try {
      // Upload files if provided
      const fileIds = [];
      if (options.files && options.files.length > 0) {
        for (const file of options.files) {
          const uploadResult = await uploadFile(
            file,
            this.session,
            this.pushId,
            typeof file === 'string' ? path.basename(file) : undefined
          );
          fileIds.push(uploadResult.fileId);
        }
      }

      // Prepare request data
      const requestData = {
        prompt,
        files: fileIds,
        model: options.model || Model.UNSPECIFIED,
        gem: options.gem,
        deepResearch: options.deepResearch || false,
        accessToken: this.accessToken,
        buildLabel: this.buildLabel,
        sessionId: this.sessionId,
      };

      // Send request
      const response = await this.session.post(
        'https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate',
        requestData,
        {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
        }
      );

      return parseResponse(response.data);
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        throw new TimeoutError();
      }
      throw new GeminiError(`Generate content failed: ${error.message}`);
    }
  }

  startChat() {
    if (!this.session) {
      throw new AuthError('Client not initialized');
    }

    return new ChatSessionImpl(this);
  }

  async close() {
    // Cleanup resources
    this.session = undefined;
    this.accessToken = undefined;
  }
}

class ChatSessionImpl {
  client;
  history = [];
  metadata = {};

  constructor(client) {
    this.client = client;
  }

  async sendMessage(prompt, files, model) {
    // Add user message to history
    this.history.push({
      role: 'user',
      parts: [{ text: prompt }],
    });

    // Generate response
    const response = await this.client.generateContent(prompt, {
      files,
      model,
    });

    // Add model response to history
    this.history.push({
      role: 'model',
      parts: [{ text: response.text }],
    });

    return response;
  }
}

module.exports = {
  GeminiClient,
  ChatSessionImpl,
};