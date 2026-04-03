import express from 'express';
import multer from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { GeminiClient, ChatSession } from './client';
import { ModelOutput } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images, PDFs, and common document types
    const allowedTypes = /jpeg|jpg|png|gif|webp|pdf|txt|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'));
    }
  }
});

// Global Gemini client instance
let geminiClient: GeminiClient | null = null;
let activeChats: Map<string, ChatSession> = new Map();

// Initialize Gemini client
async function initializeGeminiClient() {
  const secure1psid = process.env.GEMINI_SECURE_1PSID;
  const secure1psidts = process.env.GEMINI_SECURE_1PSIDTS;

  if (!secure1psid || !secure1psidts) {
    throw new Error('Missing GEMINI_SECURE_1PSID or GEMINI_SECURE_1PSIDTS environment variables');
  }

  geminiClient = new GeminiClient(secure1psid, secure1psidts);
  await geminiClient.init({ verbose: true });
  console.log('✅ Gemini client initialized');
}

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    clientInitialized: geminiClient !== null
  });
});

// Initialize client
app.post('/init', async (req, res) => {
  try {
    const { secure1psid, secure1psidts } = req.body;

    if (!secure1psid || !secure1psidts) {
      return res.status(400).json({
        error: 'Missing required fields: secure1psid, secure1psidts'
      });
    }

    geminiClient = new GeminiClient(secure1psid, secure1psidts);
    await geminiClient.init({ verbose: true });

    res.json({
      success: true,
      message: 'Gemini client initialized successfully'
    });
  } catch (error) {
    const err = error as Error;
    console.error('Init error:', err);
    res.status(500).json({
      error: 'Failed to initialize Gemini client',
      details: err.message
    });
  }
});

// Generate content (text only)
app.post('/generate', async (req, res) => {
  try {
    if (!geminiClient) {
      return res.status(400).json({ error: 'Gemini client not initialized' });
    }

    const { prompt, model, deepResearch } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const response = await geminiClient.generateContent(prompt, {
      model,
      deepResearch: deepResearch || false
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    const err = error as Error;
    console.error('Generate error:', err);
    res.status(500).json({
      error: 'Failed to generate content',
      details: err.message
    });
  }
});

// Generate content with files
app.post('/generate-with-files', upload.array('files', 10), async (req, res) => {
  try {
    if (!geminiClient) {
      return res.status(400).json({ error: 'Gemini client not initialized' });
    }

    const { prompt, model, deepResearch } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const filePaths = files ? files.map(file => file.path) : [];

    const response = await geminiClient.generateContent(prompt, {
      files: filePaths,
      model,
      deepResearch: deepResearch || false
    });

    // Clean up uploaded files after processing
    files?.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.warn('Failed to cleanup file:', file.path);
      }
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    const err = error as Error;
    console.error('Generate with files error:', err);

    // Clean up files on error
    const files = req.files as Express.Multer.File[];
    files?.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.warn('Failed to cleanup file:', file.path);
      }
    });

    res.status(500).json({
      error: 'Failed to generate content with files',
      details: err.message
    });
  }
});

// Start new chat session
app.post('/chat/start', (req, res) => {
  try {
    if (!geminiClient) {
      return res.status(400).json({ error: 'Gemini client not initialized' });
    }

    const chat = geminiClient.startChat();
    const chatId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    activeChats.set(chatId, chat);

    res.json({
      success: true,
      chatId,
      message: 'Chat session started'
    });
  } catch (error) {
    const err = error as Error;
    console.error('Start chat error:', err);
    res.status(500).json({
      error: 'Failed to start chat session',
      details: err.message
    });
  }
});

// Send message in chat
app.post('/chat/:chatId/message', upload.array('files', 10), async (req, res) => {
  try {
    const { chatId } = req.params;
    const { prompt, model } = req.body;
    const files = req.files as Express.Multer.File[];

    const chat = activeChats.get(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat session not found' });
    }

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const filePaths = files ? files.map(file => file.path) : [];

    const response = await chat.sendMessage(prompt, filePaths, model);

    // Clean up uploaded files
    files?.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.warn('Failed to cleanup file:', file.path);
      }
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    const err = error as Error;
    console.error('Chat message error:', err);

    // Clean up files on error
    const files = req.files as Express.Multer.File[];
    files?.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.warn('Failed to cleanup file:', file.path);
      }
    });

    res.status(500).json({
      error: 'Failed to send chat message',
      details: err.message
    });
  }
});

// End chat session
app.delete('/chat/:chatId', (req, res) => {
  try {
    const { chatId } = req.params;
    const deleted = activeChats.delete(chatId);

    if (deleted) {
      res.json({
        success: true,
        message: 'Chat session ended'
      });
    } else {
      res.status(404).json({ error: 'Chat session not found' });
    }
  } catch (error) {
    const err = error as Error;
    console.error('End chat error:', err);
    res.status(500).json({
      error: 'Failed to end chat session',
      details: err.message
    });
  }
});

// List active chats
app.get('/chats', (req, res) => {
  const chatIds = Array.from(activeChats.keys());
  res.json({
    success: true,
    chats: chatIds,
    count: chatIds.length
  });
});

// Error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    details: error.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');

  if (geminiClient) {
    await geminiClient.close();
  }

  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');

  if (geminiClient) {
    await geminiClient.close();
  }

  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Try to initialize client from environment variables
    if (process.env.GEMINI_SECURE_1PSID && process.env.GEMINI_SECURE_1PSIDTS) {
      await initializeGeminiClient();
    }

    app.listen(PORT, () => {
      console.log(`🚀 Gemini API Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`📝 API Docs: Check README for endpoint details`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();