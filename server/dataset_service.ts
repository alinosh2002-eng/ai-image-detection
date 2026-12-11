import { DatasetStats, ModelMetric } from '../src/types';

export const graduationDatasetStats: DatasetStats = {
  totalImages: 10000,
  trainSplit: 7200,
  testSplit: 2000,
  realCount: 5000,
  aiCount: 5000,
  realSources: [
    { name: 'Defactify Image Dataset (Hugging Face)', count: 5000, description: 'Images labelled Real (0)' },
  ],
  aiSources: [
    { name: 'Defactify Image Dataset (Hugging Face)', count: 5000, description: 'Images labelled AI-Generated (1)' },
  ],
  categories: [],
  preprocessingPipeline: [
    { step: '1. 64-bit dHash Deduplication', description: 'Remove duplicate and near-identical images before splitting.', impact: 'Reduces data leakage between train and test.' },
    { step: '2. Bicubic Resizing (224 × 224)', description: 'Convert to RGB and resize to 224 × 224.', impact: 'Matches CNN input size.' },
    { step: '3. ImageNet Normalization', description: 'Channel-wise ImageNet mean/std normalization.', impact: 'Matches pretrained backbone expectations.' },
  ],
};

export const modelMetricsData: ModelMetric[] = [
  { name: 'ResNet-50', accuracy: 94.40, precision: 92.71, recall: 96.41, f1Score: 94.53, parameters: '23.51M', inferenceSpeed: '3.12 ms', topLoss: 0 },
  { name: 'EfficientNet-B0', accuracy: 94.35, precision: 93.37, recall: 95.51, f1Score: 94.43, parameters: '4.01M', inferenceSpeed: '1.22 ms', topLoss: 0.1532 },
];
