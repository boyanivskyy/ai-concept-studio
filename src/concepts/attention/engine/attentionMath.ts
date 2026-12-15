export function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function softmax(logits: number[]): number[] {
  if (logits.length === 0) return [];
  const finite = logits.filter((x) => Number.isFinite(x));
  const maxVal = finite.length > 0 ? Math.max(...finite) : 0;
  const exps = logits.map((x) => (Number.isFinite(x) ? Math.exp(x - maxVal) : 0));
  const total = exps.reduce((sum, v) => sum + v, 0);
  if (total === 0) return logits.map(() => 0);
  return exps.map((e) => e / total);
}

/**
 * Computes Shannon entropy (in bits) of a probability distribution.
 * Lower entropy = sharper focus on 1 token; higher entropy = spread across many tokens.
 */
export function distributionEntropy(probs: number[]): number {
  let h = 0;
  for (const p of probs) {
    if (p > 1e-9) {
      h -= p * Math.log2(p);
    }
  }
  return h;
}

/**
 * Simulates scaled vs unscaled dot-product logits as head dimension d_k grows.
 * Since variance of dot product of unit-variance vectors grows linearly with d_k,
 * raw dot products scale proportionally to sqrt(d_k).
 */
export function simulateScaledSoftmax(
  baseScores: number[],
  dk: number,
  applyScaling: boolean
): {
  rawLogits: number[];
  effectiveLogits: number[];
  weights: number[];
  entropy: number;
  maxWeight: number;
} {
  const scaleFactor = Math.sqrt(dk);
  // Raw dot products grow in magnitude ~ sqrt(dk)
  const rawLogits = baseScores.map((s) => Number((s * (scaleFactor / 2)).toFixed(2)));
  const effectiveLogits = applyScaling
    ? rawLogits.map((x) => Number((x / scaleFactor).toFixed(2)))
    : rawLogits;
  const weights = softmax(effectiveLogits);
  const entropy = distributionEntropy(weights);
  const maxWeight = Math.max(...weights);

  return { rawLogits, effectiveLogits, weights, entropy, maxWeight };
}

export interface KvCacheEstimate {
  attentionCells: number;
  kvCacheGb: number;
  prefillOpsPerToken: number;
  decodeOpsWithCache: number;
  speedupFactor: number;
}

/**
 * Estimates KV cache VRAM and attention matrix scale for a 70B-class Transformer
 * (80 layers, 64 query heads, head_dim = 128, fp16 = 2 bytes).
 */
export function estimateKvCache(
  contextTokens: number,
  kvHeads: number
): KvCacheEstimate {
  const layers = 80;
  const headDim = 128;
  const bytesPerParam = 2; // FP16/BF16
  // 2 tensors (K and V) per layer
  const totalBytes =
    2 * layers * kvHeads * headDim * contextTokens * bytesPerParam;
  const kvCacheGb = totalBytes / 1e9;
  const attentionCells = contextTokens * contextTokens;

  // Without KV cache, generating 1 token recomputes attention over N^2 pairs;
  // with KV cache, it only computes 1 x N dot products.
  const prefillOpsPerToken = contextTokens;
  const decodeOpsWithCache = 1;
  const speedupFactor = Math.max(1, Math.round(contextTokens / 2));

  return {
    attentionCells,
    kvCacheGb,
    prefillOpsPerToken,
    decodeOpsWithCache,
    speedupFactor,
  };
}
