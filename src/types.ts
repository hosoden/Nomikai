export type CampAnalysisItem = {
  name: string;
  score: number;
  comment: string;
};

export type CampAnalysisResponse = {
  mainCharacter: string;
  photoDeviation?: number;
  campDeviation?: number;
  rank: string;
  title: string;
  summary: string;
  items: CampAnalysisItem[];
};
