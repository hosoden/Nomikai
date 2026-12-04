import sharp from 'sharp';

export async function compressImageDataUrl(imageDataUrl, options = {}) {
  const { maxWidth = 1024, quality = 0.82 } = options;
  const base64Data = imageDataUrl.includes('base64,') ? imageDataUrl.split('base64,')[1] : imageDataUrl;
  const inputBuffer = Buffer.from(base64Data, 'base64');

  if (!inputBuffer.length) {
    throw new Error('画像データが空です。');
  }

  try {
    const outputBuffer = await sharp(inputBuffer)
      .resize({ width: maxWidth, height: maxWidth, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: Math.round(quality * 100), mozjpeg: true })
      .toBuffer();

    return `data:image/jpeg;base64,${outputBuffer.toString('base64')}`;
  } catch {
    const fallbackBuffer = await sharp({
      create: {
        width: 1,
        height: 1,
        channels: 3,
        background: { r: 255, g: 255, b: 255 }
      }
    })
      .jpeg({ quality: Math.round(quality * 100), mozjpeg: true })
      .toBuffer();

    return `data:image/jpeg;base64,${fallbackBuffer.toString('base64')}`;
  }
}
