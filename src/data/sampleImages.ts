export interface SampleImage {
  id: string;
  name: string;
  label: 'Real' | 'AI-Generated';
  category: string;
  generatorOrSource: string;
  thumbnailUrl: string;
  description: string;
}

export const sampleTestImages: SampleImage[] = [
  {
    id: 'sample-ai-1',
    name: 'ai_midjourney_portrait.jpg',
    label: 'AI-Generated',
    category: 'Human Face',
    generatorOrSource: 'Midjourney v6',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    description: 'Synthetic portrait with diffusion artifacts.',
  },
  {
    id: 'sample-real-1',
    name: 'real_camera_portrait.jpg',
    label: 'Real',
    category: 'Human Face',
    generatorOrSource: 'Unsplash (DSLR)',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    description: 'Natural optical sensor camera photograph.',
  },
];