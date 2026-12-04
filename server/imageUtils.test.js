import { describe, expect, it } from 'vitest';
import { compressImageDataUrl } from './imageUtils.js';

describe('compressImageDataUrl', () => {
  it('returns a JPEG data URL for supported images', async () => {
    const tinyPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAIAAgAABAAxQ1n4AAAAAElFTkSuQmCC';
    const source = `data:image/png;base64,${tinyPng}`;

    const compressed = await compressImageDataUrl(source, { maxWidth: 640, quality: 0.82 });

    expect(compressed.startsWith('data:image/jpeg;base64,')).toBe(true);
    expect(compressed).not.toBe(source);
  });
});
