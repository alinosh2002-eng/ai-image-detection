import { DatasetStats, ModelMetric } from '../src/types';

export const graduationDatasetStats: DatasetStats = {
  totalImages: 10000,
  trainSplit: 8000,
  testSplit: 2000,
  realCount: 5000,
  aiCount: 5000,
  realSources: [
    { name: 'Kaggle Real Face & Scene Datasets', count: 2200, description: 'Verified camera captures' },
    { name: 'Unsplash Photography Collection', count: 1800, description: 'Landscapes, nature, textures' },
    { name: 'Flickr Creative Commons', count: 1000, description: 'Consumer everyday objects' },
  ],
  aiSources: [
    { name: 'Midjourney (v5 & v6)', count: 2000, description: 'Synthetic portraits and art' },
    { name: 'Stable Diffusion (SDXL)', count: 1600, description: 'Latent diffusion outputs' },
    { name: 'DALL-E 3', count: 1000, description: 'Complex synthesized compositions' },
    { name: 'Kaggle Deepfake Repositories', count: 400, description: 'StyleGAN and ProGAN benchmarks' },
  ],
  categories: [
    { name: 'Human Faces & Portraits', real: 1750, ai: 1750 },
    { name: 'Natural Scenes & Landscapes', real: 1650, ai: 1650 },
    { name: 'Objects & Vehicles', real: 1600, ai: 1600 },
  ],
  preprocessingPipeline: [
    { step: '1. Integrity Verification', description: 'Purge corrupted files.', impact: 'Prevents NaN gradients.' },
    { step: '2. Perceptual Hash Deduplication', description: 'Remove duplicates with dHash.', impact: 'Eliminates data leakage.' },
    { step: '3. Bicubic Resizing (224 × 224)', description: 'Standardize to 224x224 RGB.', impact: 'Fits CNN backbone dimensions.' },
    { step: '4. ImageNet Normalization', description: 'Normalize mean/std.', impact: 'Accelerates model convergence.' },
  ],
};

export const modelMetricsData: ModelMetric[] = [
  { name: 'ResNet-50', accuracy: 96.4, precision: 95.8, recall: 97.1, f1Score: 96.4, parameters: '25.6M', inferenceSpeed: '38 ms', topLoss: 0.124 },
  { name: 'EfficientNet-B0', accuracy: 97.1, precision: 96.7, recall: 97.6, f1Score: 97.1, parameters: '5.3M', inferenceSpeed: '26 ms', topLoss: 0.098 },
];