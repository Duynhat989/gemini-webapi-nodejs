import { AxiosInstance } from 'axios';
import * as path from 'path';
import * as fs from 'fs';

import { ModelOutput, AvailableModel, ChatHistory, ChatInfo, Gem } from './types';
import { Model, AccountStatus, DEFAULT_TIMEOUT } from './constants';
import { GeminiError, AuthError, TimeoutError } from './exceptions';
import { getAccessToken } from './utils/getAccessToken';
import { uploadFile } from './utils/uploadFile';
import { parseResponse } from './utils/parseResponse';
import { GemMixin } from './components/GemMixin';
import { ResearchMixin } from './components/ResearchMixin';

export interface ChatSession {
  metadata: any;
  sendMessage(
    prompt: string,
    files?: Array<string | Buffer>,
    model?: Model | string
  ): Promise<ModelOutput>;
}

export class GeminiClient extends GemMixin {
  private secure1psid?: string;
  private secure1psidts?: string;
  private proxy?: string;
  private session?: AxiosInstance;
  private accessToken?: string;
  private buildLabel?: string;
  private sessionId?: string;
  private language: string = 'en';
  private pushId?: string;
  private timeout: number = DEFAULT_TIMEOUT;
  private verbose: boolean = false;
  private accountStatus: AccountStatus = AccountStatus.AVAILABLE;

  constructor(
    secure1psid?: string,
    secure1psidts?: string,
    proxy?: string
  ) {
    super();
    this.secure1psid = secure1psid;
    this.secure1psidts = secure1psidts;
    this.proxy = proxy;
  }

  async init(options: {
    timeout?: number;
    verbose?: boolean;
  } = {}): Promise<void> {
    this.timeout = options.timeout || DEFAULT_TIMEOUT;
    this.verbose = options.verbose || false;

    try {
      const cookies: Record<string, string> = {};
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
      const err = error as Error;
      throw new AuthError(`Initialization failed: ${err.message}`);
    }
  }

  async generateContent(
    prompt: string,
    options: {
      files?: Array<string | Buffer>;
      model?: Model | AvailableModel | string;
      gem?: Gem | string;
      deepResearch?: boolean;
    } = {}
  ): Promise<ModelOutput> {
    if (!this.session || !this.accessToken) {
      throw new AuthError('Client not initialized');
    }

    if (!prompt.trim()) {
      throw new GeminiError('Prompt cannot be empty');
    }

    try {
      // Upload files if provided
      const fileIds: string[] = [];
      if (options.files && options.files.length > 0) {
        for (const file of options.files) {
          const uploadResult = await uploadFile(
            file,
            this.session,
            this.pushId!,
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
      const err = error as any;
      if (err.code === 'ECONNABORTED') {
        throw new TimeoutError();
      }
      throw new GeminiError(`Generate content failed: ${err.message}`);
    }
  }

  startChat(): ChatSession {
    if (!this.session) {
      throw new AuthError('Client not initialized');
    }

    return new ChatSessionImpl(this);
  }

  async close(): Promise<void> {
    // Cleanup resources
    this.session = undefined;
    this.accessToken = undefined;
  }
}

class ChatSessionImpl implements ChatSession {
  private client: GeminiClient;
  private history: ChatHistory[] = [];
  public metadata: any = {};

  constructor(client: GeminiClient) {
    this.client = client;
  }

  async sendMessage(
    prompt: string,
    files?: Array<string | Buffer>,
    model?: Model | string
  ): Promise<ModelOutput> {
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