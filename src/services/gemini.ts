import type { CampAnalysisResponse } from '../types';

const API_URL = '/api/analyze';

export async function analyzeCampImage(imageDataUrl: string): Promise<CampAnalysisResponse> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageDataUrl }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || '診断に失敗しました。');
  }

  return response.json();
}
