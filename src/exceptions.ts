export class GeminiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'GeminiError';
  }
}

export class AuthError extends GeminiError {
  constructor(message: string = 'Authentication failed') {
    super(message, 'AUTH_ERROR');
    this.name = 'AuthError';
  }
}

export class TimeoutError extends GeminiError {
  constructor(message: string = 'Request timed out') {
    super(message, 'TIMEOUT_ERROR');
    this.name = 'TimeoutError';
  }
}

export class UsageLimitExceeded extends GeminiError {
  constructor(message: string = 'Usage limit exceeded') {
    super(message, 'USAGE_LIMIT_EXCEEDED');
    this.name = 'UsageLimitExceeded';
  }
}

export class TemporarilyBlocked extends GeminiError {
  constructor(message: string = 'Account temporarily blocked') {
    super(message, 'TEMPORARILY_BLOCKED');
    this.name = 'TemporarilyBlocked';
  }
}

export class ModelInvalid extends GeminiError {
  constructor(message: string = 'Invalid model specified') {
    super(message, 'MODEL_INVALID');
    this.name = 'ModelInvalid';
  }
}