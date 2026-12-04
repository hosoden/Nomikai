import { describe, expect, it } from 'vitest';
import { buildGeminiRequest } from './geminiRequest.js';

describe('buildGeminiRequest', () => {
  it('uses the supported system instruction and response schema shape', () => {
    const request = buildGeminiRequest('data:image/jpeg;base64,abc123', 'system prompt');

    expect(request.systemInstruction).toEqual({ parts: [{ text: 'system prompt' }] });
    expect(request.generationConfig.responseSchema.properties.photoDeviation).toEqual({
      type: 'integer',
      minimum: 40,
      maximum: 100
    });
    expect(request.generationConfig.responseSchema.properties.items.items.properties.score).toEqual({
      type: 'integer',
      minimum: 40,
      maximum: 100
    });
  });
});
