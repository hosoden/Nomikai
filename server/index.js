import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { compressImageDataUrl } from './imageUtils.js';
import { getUserFriendlyGeminiMessage, isTransientGeminiError } from './geminiErrors.js';
import { getGeminiModelName } from './geminiConfig.js';
import { getGeminiSystemPrompt } from './geminiPrompt.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, '..', 'dist');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(basicAuthMiddleware);
app.use(express.static(distPath));

app.post('/api/analyze', async (req, res) => {
  const { image } = req.body;

  if (!image) {
    return res.status(400).send('画像が選択されていません。');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).send('Gemini APIキーが設定されていません。');
  }

  const systemPrompt = getGeminiSystemPrompt();

  try {
    const compressedImageDataUrl = await compressImageDataUrl(image, { maxWidth: 768, quality: 0.7 });
    const requestBody = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: 'この写真を見て、写真偏差値を診断してください。' },
            { inline_data: { mime_type: 'image/jpeg', data: compressedImageDataUrl.split(',')[1] } }
          ]
        }
      ],
      systemInstruction: {
        role: 'system',
        parts: [{ text: systemPrompt }]
      },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            mainCharacter: { type: 'string' },
            photoDeviation: { type: 'integer', minimum: 40, maximum: 100 },
            rank: { type: 'string' },
            title: { type: 'string' },
            summary: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  score: { type: 'integer', minimum: 40, maximum: 100 },
                  comment: { type: 'string' }
                },
                required: ['name', 'score', 'comment']
              }
            }
          },
          required: ['mainCharacter', 'photoDeviation', 'rank', 'title', 'summary', 'items']
        }
      }
    };

    const modelName = getGeminiModelName();

    let response;
    let lastErrorMessage = '';
    let attempt = 0;

    while (attempt < 3) {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=` + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(text);
        return res.json(parsed);
      }

      lastErrorMessage = data.error?.message || 'Gemini APIとの通信に失敗しました。';
      if (!isTransientGeminiError(response.status, lastErrorMessage)) {
        break;
      }

      attempt += 1;
      if (attempt >= 3) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }

    return res.status(502).send(getUserFriendlyGeminiMessage(response?.status, lastErrorMessage));
  } catch (error) {
    return res.status(500).send(error instanceof Error ? error.message : '診断の処理に失敗しました。');
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(port, () => {
  console.log(`PicScore server listening on port ${port}`);
});

export function basicAuthMiddleware(req, res, next) {
  const username = process.env.BASIC_AUTH_USERNAME;
  const password = process.env.BASIC_AUTH_PASSWORD;

  if (!username || !password) {
    return next();
  }

  const authHeader = req.headers.authorization || '';
  const expected = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');

  if (authHeader === expected) {
    return next();
  }

  res.set('WWW-Authenticate', 'Basic realm="PicScore"');
  return res.status(401).send('認証が必要です。');
}
