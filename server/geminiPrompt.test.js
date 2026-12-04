import { describe, expect, it } from 'vitest';
import { getGeminiSystemPrompt } from './geminiPrompt.js';

describe('geminiPrompt', () => {
  it('asks for one summary and four evaluation points for photos', () => {
    const prompt = getGeminiSystemPrompt();

    expect(prompt).toContain('総評');
    expect(prompt).toContain('4つの観点');
    expect(prompt).toContain('写真');
  });
});
