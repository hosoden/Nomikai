import type { CampAnalysisItem } from '../types';

const fallbackItems = [
  { name: '観点1', score: 70, comment: 'バランスの良い一枚でした。' },
  { name: '観点2', score: 70, comment: '雰囲気が印象的でした。' },
  { name: '観点3', score: 70, comment: '自然な構図でした。' },
  { name: '観点4', score: 70, comment: '楽しさが伝わってきます。' },
];

export function normalizeAnalysisItems(items: CampAnalysisItem[] | undefined): CampAnalysisItem[] {
  const safeItems = Array.isArray(items) ? items : [];
  if (safeItems.length >= 4) {
    return safeItems.slice(0, 4);
  }

  return [...safeItems, ...fallbackItems.slice(safeItems.length)].map((item, index) => ({
    ...item,
    name: item.name || `観点${index + 1}`,
  }));
}
