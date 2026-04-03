class GeminiError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'GeminiError';
    this.code = code;
  }
}

class AuthError extends GeminiError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_ERROR');
    this.name = 'AuthError';
  }
}

class TimeoutError extends GeminiError {
  constructor(message = 'Request timed out') {
    super(message, 'TIMEOUT_ERROR');
    this.name = 'TimeoutError';
  }
}

class UsageLimitExceeded extends GeminiError {
  constructor(message = 'Usage limit exceeded') {
    super(message, 'USAGE_LIMIT_EXCEEDED');
    this.name = 'UsageLimitExceeded';
  }
}

class TemporarilyBlocked extends GeminiError {
  constructor(message = 'Account temporarily blocked') {
    super(message, 'TEMPORARILY_BLOCKED');
    this.name = 'TemporarilyBlocked';
  }
}

class ModelInvalid extends GeminiError {
  constructor(message = 'Invalid model specified') {
    super(message, 'MODEL_INVALID');
    this.name = 'ModelInvalid';
  }
}

module.exports = {
  GeminiError,
  AuthError,
  TimeoutError,
  UsageLimitExceeded,
  TemporarilyBlocked,
  ModelInvalid,
};