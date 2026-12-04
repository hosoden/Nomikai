import { describe, expect, it } from 'vitest';
import { getGeminiSystemPrompt } from './geminiPrompt.js';

describe('geminiPrompt', () => {
  it('asks for balanced serious and playful year-end party photo ratings', () => {
    const prompt = getGeminiSystemPrompt();

    expect(prompt).toContain('総評');
    expect(prompt).toContain('4つの評価観点');
    expect(prompt).toContain('会社の忘年会');
    expect(prompt).toContain('おふざけ観点');
    expect(prompt).toContain('40〜100');
  });
});
