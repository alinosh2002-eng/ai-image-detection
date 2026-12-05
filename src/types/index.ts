export type ClassificationType = 'Real' | 'AI-Generated';

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  createdAt: string;
}

export interface ForensicIndicators {
  frequencyArtifacts: number;
  textureConsistency: number;
  edgeCoherence: number;
  noiseDistribution: number;
  gradientSmoothness: number;
}

export interface AnalysisRecord {
  id: string;
  userId: string;
  imageName: string;
  imagePreviewUrl: string;
  classification: ClassificationType;
  confidence: number;
  analysisDate: string;
  modelUsed: 'ResNet-50' | 'EfficientNet-B0';
  preprocessingTimeMs: number;
  inferenceTimeMs: number;
  indicators: ForensicIndicators;
  tensorDimensions: string;
  camHeatmapData?: number[][];
}

export interface DatasetStats {
  totalImages: number;
  trainSplit: number;
  testSplit: number;
  realCount: number;
  aiCount: number;
  realSources: { name: string; count: number; description: string }[];
  aiSources: { name: string; count: number; description: string }[];
  categories: { name: string; real: number; ai: number }[];
  preprocessingPipeline: { step: string; description: string; impact: string }[];
}

export interface ModelMetric {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  parameters: string;
  inferenceSpeed: string;
  topLoss: number;
}