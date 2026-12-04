import { describe, expect, it } from 'vitest';
import { getUserFriendlyGeminiMessage, isTransientGeminiError } from './geminiErrors.js';

describe('geminiErrors', () => {
  it('treats high-demand responses as transient', () => {
    const message = 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.';

    expect(isTransientGeminiError(429, message)).toBe(true);
    expect(isTransientGeminiError(503, message)).toBe(true);
  });

  it('returns a friendly message for transient Gemini failures', () => {
    const message = 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.';

    expect(getUserFriendlyGeminiMessage(429, message)).toContain('少し混み合って');
  });
});
