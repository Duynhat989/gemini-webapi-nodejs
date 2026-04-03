# Gemini WebAPI Node.js

A reverse-engineered Node.js wrapper for the [Google Gemini](https://gemini.google.com) web app.

## Features

- **Persistent Cookies** - Automatically refreshes cookies in background
- **Image Support** - Upload and analyze images
- **System Prompt** - Supports customizing the model's system prompt with Gemini Gems
- **Asynchronous** - Utilizes async/await for efficient API calls
- **JavaScript** - Full JavaScript support with JSDoc type definitions
- **Chat Sessions** - Maintain conversation context across multiple messages

## Installation

```bash
npm install
npm run build
```

## Authentication

1. Go to https://gemini.google.com and log in with your Google account
2. Press F12 to open the web inspector, go to the `Network` tab, and refresh the page
3. Click any request and copy the cookie values of `__Secure-1PSID` and `__Secure-1PSIDTS`

## Quick Start

```javascript
const { GeminiClient } = require('./src');

async function main() {
  // Initialize client with cookies
  const client = new GeminiClient(
    "YOUR_SECURE_1PSID_COOKIE",
    "YOUR_SECURE_1PSIDTS_COOKIE"
  );

  await client.init({ verbose: true });

  // Generate content
  const response = await client.generateContent("Hello, how are you?");
  console.log(response.text);
}

main().catch(console.error);
```

## Usage Examples

### Basic Text Generation

```javascript
const response = await client.generateContent(
  "Explain quantum computing in simple terms"
);
console.log(response.text);
```

### Image Analysis

```javascript
const response = await client.generateContent(
  "What's in this image? Describe it in detail.",
  {
    files: ["./path/to/image.jpg"]
  }
);
console.log(response.text);
```

### Chat Conversations

```javascript
const chat = client.startChat();

// First message
const response1 = await chat.sendMessage("What is the capital of France?");
console.log(response1.text);

// Continue conversation
const response2 = await chat.sendMessage("What's the population there?");
console.log(response2.text);
```

### Multiple Images

```javascript
const response = await client.generateContent(
  "Compare these two images. What are the differences?",
  {
    files: ["./image1.jpg", "./image2.png"]
  }
);
```

## HTTP API Examples

The server provides a REST API for easy integration. Start the server with `npm start` and use these cURL examples to test the endpoints.

### Health Check
```bash
curl http://localhost:3000/health
```

### Initialize Client
```bash
curl -X POST http://localhost:3000/init \
  -H "Content-Type: application/json" \
  -d '{
    "secure1psid": "YOUR_SECURE_1PSID_COOKIE",
    "secure1psidts": "YOUR_SECURE_1PSIDTS_COOKIE"
  }'
```

### Generate Text Content
```bash
curl -X POST http://localhost:3000/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Hello! Can you tell me about Node.js?",
    "model": "gemini-pro",
    "deepResearch": false
  }'
```

### Generate Content with Files
```bash
curl -X POST http://localhost:3000/generate-with-files \
  -F "prompt=What's in this image?" \
  -F "files=@./path/to/image.jpg" \
  -F "model=gemini-pro-vision"
```

### Start Chat Session
```bash
curl -X POST http://localhost:3000/chat/start
```

### Send Chat Message
```bash
curl -X POST http://localhost:3000/chat/YOUR_CHAT_ID/message \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is the capital of France?",
    "model": "gemini-pro"
  }'
```

### Send Chat Message with Files
```bash
curl -X POST http://localhost:3000/chat/YOUR_CHAT_ID/message \
  -F "prompt=Analyze this image" \
  -F "files=@./path/to/image.png"
```

### List Active Chats
```bash
curl http://localhost:3000/chats
```

### End Chat Session
```bash
curl -X DELETE http://localhost:3000/chat/YOUR_CHAT_ID
```

## API Reference

### GeminiClient

#### Constructor
```typescript
new GeminiClient(secure1psid?: string, secure1psidts?: string, proxy?: string)
```

#### Methods

##### `init(options?: { timeout?: number; verbose?: boolean })`
Initialize the client with authentication.

##### `generateContent(prompt: string, options?: { files?: Array<string | Buffer>; model?: Model | string; gem?: Gem | string; deepResearch?: boolean })`
Generate content with optional file uploads.

##### `startChat()`
Start a new chat session that maintains conversation history.

##### `close()`
Close the client and cleanup resources.

### ChatSession

##### `sendMessage(prompt: string, files?: Array<string | Buffer>, model?: Model | string)`
Send a message in the chat session and get response.

## Project Structure

```
libnode/
├── src/
│   ├── client.ts          # Main GeminiClient class
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   ├── components/        # Mixins for additional features
│   └── index.ts           # Main exports
├── tests/                 # Test files
├── dist/                  # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README.md
```

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Test API endpoints
npm run test-api

# Lint code
npm run lint

# Format code
npm run format

# Run demo
npm run demo
```

## Error Handling

The library throws specific error types:

- `AuthError` - Authentication failures
- `TimeoutError` - Request timeouts
- `UsageLimitExceeded` - API quota exceeded
- `TemporarilyBlocked` - Account temporarily blocked
- `ModelInvalid` - Invalid model specified
- `GeminiError` - General API errors

```javascript
try {
  const response = await client.generateContent("Hello!");
  console.log(response.text);
} catch (error) {
  if (error instanceof AuthError) {
    console.log("Please check your cookies");
  } else if (error instanceof TimeoutError) {
    console.log("Request timed out, try again");
  } else {
    console.log("Other error:", error.message);
  }
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run `npm test`
6. Submit a pull request

## License

MIT

## Disclaimer

This is an unofficial wrapper and may break if Google changes their API. Use at your own risk.