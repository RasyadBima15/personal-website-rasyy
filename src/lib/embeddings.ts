/**
 * Mathematical utilities for vector embeddings and similarity ranking
 */

export function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function magnitude(vec: number[]): number {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) {
    sum += vec[i] * vec[i];
  }
  return Math.sqrt(sum);
}

export function normalizeVector(vec: number[]): number[] {
  const mag = magnitude(vec);
  if (mag === 0) return vec;
  return vec.map((val) => val / mag);
}

/**
 * Computes Cosine Similarity between two numerical vectors.
 * Returns a value between -1.0 and 1.0 (clamped to 0.0 - 1.0 for practical semantic ranking).
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
  if (vecA.length !== vecB.length) return 0;

  const magA = magnitude(vecA);
  const magB = magnitude(vecB);
  if (magA === 0 || magB === 0) return 0;

  const similarity = dotProduct(vecA, vecB) / (magA * magB);
  return Math.max(0, Math.min(1, similarity));
}

/**
 * Deterministic pseudo-embedding generator used for seeding offline baseline representations
 * when external models are not called during initial database population.
 * Produces a normalized 384-dimensional vector based on term frequency and hash projections.
 */
export function generateDeterministicEmbedding(text: string, dimensions = 384): number[] {
  const vector = new Array(dimensions).fill(0);
  const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);

  if (tokens.length === 0) return vector;

  for (const token of tokens) {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = (hash << 5) - hash + token.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dimensions;
    const sign = hash % 2 === 0 ? 1 : -1;
    vector[idx] += sign * (1 / Math.sqrt(tokens.length));
  }

  return normalizeVector(vector);
}
