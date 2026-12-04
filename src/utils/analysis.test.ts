import { describe, expect, it } from 'vitest';
import { normalizeAnalysisItems } from './analysis';

describe('normalizeAnalysisItems', () => {
  it('pads analysis items to four entries when the model returns fewer', () => {
    const normalized = normalizeAnalysisItems([
      { name: '焚き火', score: 86, comment: 'いいね' },
      { name: '食事', score: 78, comment: '良い' },
      { name: '設営', score: 72, comment: 'まあまあ' },
    ]);

    expect(normalized).toHaveLength(4);
    expect(normalized[3].name).toContain('観点');
  });
});
