import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compressImageFile } from './imageCompression';

describe('compressImageFile', () => {
  beforeEach(() => {
    class MockImage {
      width = 1200;
      height = 800;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    }

    class MockFileReader {
      result: string | ArrayBuffer | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsDataURL(blob: Blob) {
        this.result = `data:image/jpeg;base64,${blob.size}`;
        this.onload?.();
      }
    }

    vi.stubGlobal('Image', MockImage as unknown as typeof Image);
    vi.stubGlobal('FileReader', MockFileReader as unknown as typeof FileReader);
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:test'),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns a compressed data URL for an uploaded image', async () => {
    const originalCreateElement = document.createElement.bind(document);
    const canvasMock = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({ drawImage: vi.fn() })),
      toBlob: vi.fn((callback: BlobCallback) => callback(new Blob(['compressed'], { type: 'image/jpeg' }))),
    };

    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return canvasMock as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tagName);
    });

    const file = new File(['image-content'], 'photo.jpg', { type: 'image/jpeg' });
    const result = await compressImageFile(file, { maxWidth: 640, quality: 0.75 });

    expect(result).toContain('data:image/jpeg;base64,');
    expect(canvasMock.toBlob).toHaveBeenCalled();
  });
});
