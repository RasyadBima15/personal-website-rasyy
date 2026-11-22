import { describe, it, expect } from 'vitest';
import {
  cosineSimilarity,
  normalizeVector,
  dotProduct,
  magnitude,
  generateDeterministicEmbedding,
} from '@/lib/embeddings';

describe('Vector Mathematics & Semantic Similarity', () => {
  it('correctly calculates dot product', () => {
    expect(dotProduct([1, 2, 3], [4, 5, 6])).toBe(32);
  });

  it('correctly calculates vector magnitude', () => {
    expect(magnitude([3, 4])).toBe(5);
  });

  it('normalizes vector to unit length', () => {
    const unit = normalizeVector([3, 4]);
    expect(magnitude(unit)).toBeCloseTo(1.0, 5);
  });

  it('returns 1.0 for identical vectors', () => {
    const vec = [0.5, 0.5, 0.5, 0.5];
    expect(cosineSimilarity(vec, vec)).toBeCloseTo(1.0, 5);
  });

  it('returns 0.0 for orthogonal vectors', () => {
    const vecA = [1, 0];
    const vecB = [0, 1];
    expect(cosineSimilarity(vecA, vecB)).toBe(0);
  });

  it('returns 0 for empty or mismatched vectors', () => {
    expect(cosineSimilarity([], [1, 2])).toBe(0);
    expect(cosineSimilarity([1], [1, 2])).toBe(0);
  });

  it('generates consistent deterministic embeddings of specified dimensions', () => {
    const text = 'FastAPI Celery Redis RAG LangChain';
    const emb1 = generateDeterministicEmbedding(text, 384);
    const emb2 = generateDeterministicEmbedding(text, 384);

    expect(emb1.length).toBe(384);
    expect(emb1).toEqual(emb2);
    expect(magnitude(emb1)).toBeCloseTo(1.0, 5);
  });

  it('yields higher similarity for semantically related texts', () => {
    const techVec = generateDeterministicEmbedding('Python FastAPI backend PostgreSQL');
    const matchVec = generateDeterministicEmbedding('Looking for Python FastAPI backend engineer');
    const unrelatedVec = generateDeterministicEmbedding('Organic gardening tomato planting fertilizer');

    const scoreRelated = cosineSimilarity(techVec, matchVec);
    const scoreUnrelated = cosineSimilarity(techVec, unrelatedVec);

    expect(scoreRelated).toBeGreaterThan(scoreUnrelated);
  });
});
