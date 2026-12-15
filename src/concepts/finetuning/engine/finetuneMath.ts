export interface LoraCalcResult {
  fullParamsM: number;
  loraParamsM: number;
  trainablePct: number;
  fullVramGb: number;
  loraVramGb: number;
  qloraVramGb: number;
  fitsSingle24GbGpu: boolean;
}

/**
 * Estimates trainable parameters and training VRAM for Full Fine-Tuning vs LoRA vs QLoRA.
 * Full FT in FP16 + AdamW requires ~16 bytes/param (weights + grads + 2x FP32 optimizer states).
 * LoRA freezes base weights (FP16 = 2 bytes/param) and trains only ~0.1%-1% adapter weights.
 * QLoRA quantizes frozen base weights to NF4 (~0.6 bytes/param).
 */
export function computeLoraSavings(
  modelBillions: number,
  rank: number
): LoraCalcResult {
  const fullParamsM = modelBillions * 1000;
  // Approximate LoRA adapter params across Q/K/V/O + MLP projections for a given rank r
  const scaleFactor = Math.sqrt(modelBillions / 7);
  const loraParamsM = Number((2.6 * rank * scaleFactor).toFixed(1));
  const trainablePct = Number(((loraParamsM / fullParamsM) * 100).toFixed(3));

  const fullVramGb = Number((modelBillions * 16 + 4).toFixed(1));
  const loraVramGb = Number((modelBillions * 2.1 + (loraParamsM / 1000) * 16 + 3).toFixed(1));
  const qloraVramGb = Number((modelBillions * 0.65 + (loraParamsM / 1000) * 16 + 2.5).toFixed(1));

  return {
    fullParamsM,
    loraParamsM,
    trainablePct,
    fullVramGb,
    loraVramGb,
    qloraVramGb,
    fitsSingle24GbGpu: qloraVramGb <= 24,
  };
}

export type TaskDifficulty = 'trivial' | 'hard-bug';

export interface ReasoningSimResult {
  accuracyPct: number;
  latencySec: number;
  relativeCostX: number;
  verdict: string;
}

export function simulateTestTimeCompute(
  thinkingTokens: number,
  difficulty: TaskDifficulty
): ReasoningSimResult {
  if (difficulty === 'trivial') {
    const accuracyPct = Math.min(99, Math.round(96 + Math.min(3, thinkingTokens / 1500)));
    const latencySec = Number((0.8 + thinkingTokens / 75).toFixed(1));
    const relativeCostX = Number((1 + thinkingTokens / 250).toFixed(1));
    const verdict =
      thinkingTokens > 1000
        ? 'Overthinking! Burning extra seconds and output budget for +1% gain on a trivial task.'
        : 'Right-sized: zero or minimal thinking tokens keeps latency crisp.';
    return { accuracyPct, latencySec, relativeCostX, verdict };
  }

  // Hard multi-file debugging / math problem: logarithmic gain with test-time compute
  const boost = 44 * (1 - Math.exp(-thinkingTokens / 1800));
  const accuracyPct = Math.min(94, Math.round(48 + boost));
  const latencySec = Number((1.2 + thinkingTokens / 75).toFixed(1));
  const relativeCostX = Number((1 + thinkingTokens / 300).toFixed(1));
  const verdict =
    thinkingTokens < 600
      ? 'Under-budgeted: model jumps straight to an answer and misses edge cases.'
      : thinkingTokens <= 4000
      ? 'Sweet spot: enough thinking tokens to self-check hypotheses and catch bugs.'
      : 'Diminishing returns: accuracy plateaus while latency and output cost climb.';

  return { accuracyPct, latencySec, relativeCostX, verdict };
}
