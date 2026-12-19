import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const apiKey = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function getErrorMessage(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; statusCode?: number; message?: string };
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : 'Unexpected server error.';
  const status = typeof anyErr?.status === 'number'
    ? anyErr.status
    : typeof anyErr?.statusCode === 'number'
      ? anyErr.statusCode
      : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API key permission error. Please verify your key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Voice generation quota reached. Please wait a moment and try again.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const { status } = getErrorMessage(err);
      const retryable = status === 429 || status >= 500;
      if (!retryable || attempt >= retries) {
        throw err;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt - 1)));
    }
  }
}

const app = express();
const allowedOrigins = new Set(
  (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin) {
    if (!allowedOrigins.has(origin)) {
      res.status(403).json({ error: 'Origin not allowed.' });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.' });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';

    if (!rawText) {
      res.status(400).json({ error: 'Narration text is required.' });
      return;
    }
    if (rawText.length > 2000) {
      res.status(400).json({ error: 'Narration text must be under 2,000 characters.' });
      return;
    }

    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
    const style = rawStyle
      ? rawStyle.slice(0, 200)
      : 'Warm, welcoming, clear, and friendly school portal tutorial narrator speaking at a steady pace.';

    const interaction = await withRetry(() =>
      audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice,
            },
          ],
        },
        store: false,
      })
    );

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'The voice model returned no audio data. Please try again.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      voice,
    });
  } catch (err) {
    console.error('[/api/tts] Error:', err);
    const { status, message } = getErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/analyze-screenshot', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.' });
      return;
    }

    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'image/jpeg';
    const context = typeof req.body?.context === 'string' ? req.body.context.trim().slice(0, 300) : '';
    const pace = req.body?.pace === 'detailed' ? 'detailed' : 'fast';
    const stepIndex = typeof req.body?.stepIndex === 'number' ? req.body.stepIndex : null;
    const totalSteps = typeof req.body?.totalSteps === 'number' ? req.body.totalSteps : null;

    if (!imageBase64) {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP screenshots are supported.' });
      return;
    }

    const lengthRule =
      pace === 'fast'
        ? 'one very short, crisp spoken sentence (6-12 words max) so the full tutorial stays around 15-20 seconds'
        : 'one to two natural spoken sentences (18-32 words)';

    const positionNote =
      stepIndex !== null && totalSteps !== null
        ? ` This is screenshot ${stepIndex + 1} of ${totalSteps}.`
        : '';
    const goalNote = context
      ? ` User goal: "${context}".`
      : ' Infer the exact task shown on this screen automatically.';

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: `Analyze this app screenshot for a step-by-step video tutorial.${positionNote}${goalNote} Write a short tutorial step title, a clear suggested overall tutorialTitle (3-6 words, e.g. "How to Add a Student"), a friendly spoken voiceover narration (${lengthRule}, easy to speak aloud, describing exact buttons/fields visible), and 2 short action tips shown next to the phone.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              tutorialTitle: {
                type: 'string',
                description: 'Concise overall tutorial title (3-6 words).',
              },
              title: { type: 'string', description: 'Short 2-5 word step title.' },
              narration: {
                type: 'string',
                description: 'Natural spoken tutorial narration matching requested word count.',
              },
              tips: {
                type: 'array',
                items: { type: 'string' },
                description: 'Two concise bullet tips matching visible controls on this screen.',
              },
            },
            required: ['tutorialTitle', 'title', 'narration', 'tips'],
          },
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      })
    );

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      res.status(502).json({ error: 'Could not generate a script for this screenshot.' });
      return;
    }

    const parsed = JSON.parse(outputText) as {
      tutorialTitle?: string;
      title?: string;
      narration?: string;
      tips?: string[];
    };
    res.json({
      tutorialTitle: typeof parsed.tutorialTitle === 'string' ? parsed.tutorialTitle : undefined,
      title: typeof parsed.title === 'string' ? parsed.title : 'Tutorial Step',
      narration: typeof parsed.narration === 'string' ? parsed.narration : '',
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3) : [],
    });
  } catch (err) {
    console.error('[/api/analyze-screenshot] Error:', err);
    const { status, message } = getErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

const port = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
