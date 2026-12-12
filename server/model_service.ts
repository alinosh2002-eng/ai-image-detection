import type { ClassificationType, ForensicIndicators } from '../src/types';

// Python inference microservice (Step 1). Override with the INFERENCE_URL env var if needed.
const INFERENCE_URL = process.env.INFERENCE_URL || 'http://127.0.0.1:5001/predict';
const TIMEOUT_MS = 60_000; // the first request is slower: the model loads and Grad-CAM runs on CPU

export interface InferenceResult {
  classification: ClassificationType;
  confidence: number;
  modelUsed: 'ResNet-50' | 'EfficientNet-B0';
  preprocessingTimeMs: number;
  inferenceTimeMs: number;
  indicators: ForensicIndicators;
  camHeatmapData: number[][];
}

/**
 * Sends the image to the real Python model and returns its measured output.
 * Errors starting with "Model service" are mapped to HTTP 503 by the route in server.ts.
 */
export async function runCNNInference(
  imageBase64: string,
  preferredModel: 'ResNet-50' | 'EfficientNet-B0' = 'EfficientNet-B0'
): Promise<InferenceResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(INFERENCE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, preferredModel }),
      signal: controller.signal,
    });
  } catch (err: any) {
    const reason = err?.name === 'AbortError' ? 'request timed out' : 'cannot be reached';
    throw new Error(`Model service unavailable: ${reason}. Make sure the Python service is running on port 5001.`);
  } finally {
    clearTimeout(timer);
  }

  let data: any;
  try {
    data = await response.json();
  } catch {
    throw new Error('Model service returned an invalid response.');
  }

  if (!response.ok) {
    const message = data?.error || `status ${response.status}`;
    // 5xx from Python (for example, weights missing) = model service problem; 4xx = bad image
    throw new Error(response.status >= 500 ? `Model service error: ${message}` : message);
  }

  if (
    (data.classification !== 'Real' && data.classification !== 'AI-Generated') ||
    typeof data.confidence !== 'number' ||
    typeof data.preprocessingTimeMs !== 'number' ||
    typeof data.inferenceTimeMs !== 'number'
  ) {
    throw new Error('Model service returned an unexpected response format.');
  }

  return {
    classification: data.classification as ClassificationType,
    confidence: data.confidence,
    modelUsed: data.modelUsed as 'ResNet-50' | 'EfficientNet-B0',
    preprocessingTimeMs: data.preprocessingTimeMs,
    inferenceTimeMs: data.inferenceTimeMs,
    indicators: data.indicators as ForensicIndicators,
    camHeatmapData: data.camHeatmapData,
  };
}