import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { compressImageDataUrl } from './imageUtils.js';
import { getUserFriendlyGeminiMessage, isTransientGeminiError } from './geminiErrors.js';
import { getGeminiModelName } from './geminiConfig.js';
import { getGeminiSystemPrompt } from './geminiPrompt.js';
import { buildGeminiRequest } from './geminiRequest.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, '..', 'dist');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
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

  try {
    const compressedImageDataUrl = await compressImageDataUrl(image, { maxWidth: 768, quality: 0.7 });
    const requestBody = buildGeminiRequest(compressedImageDataUrl, getGeminiSystemPrompt());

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
        console.error('Gemini API request failed', {
          status: response.status,
          message: lastErrorMessage
        });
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
    console.error('Gemini analysis failed', error);
    return res.status(500).send(error instanceof Error ? error.message : '診断の処理に失敗しました。');
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(port, () => {
  console.log(`NOMISCORE server listening on port ${port}`);
});
