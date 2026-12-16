export type QuantPrecision = 'fp16' | 'int8' | 'q4' | 'q2';

export interface QuantFitResult {
  bytesPerParam: number;
  weightsGb: number;
  runtimeOverheadGb: number;
  totalRamGb: number;
  qualityRetention: string;
  fitsLaptop16Gb: boolean;
  fitsRtx24Gb: boolean;
  fitsH10080Gb: boolean;
}

const PRECISION_META: Record<
  QuantPrecision,
  { bytes: number; quality: string }
> = {
  fp16: { bytes: 2.0, quality: '100% (Reference baseline)' },
  int8: { bytes: 1.0, quality: '~99.6% (Virtually lossless)' },
  q4: { bytes: 0.56, quality: '~98.5% (Production sweet spot)' },
  q2: { bytes: 0.32, quality: '~82% (Noticeable brain damage)' },
};

export function computeQuantizationFit(
  modelBillions: number,
  precision: QuantPrecision
): QuantFitResult {
  const meta = PRECISION_META[precision];
  const weightsGb = Number((modelBillions * meta.bytes).toFixed(1));
  const runtimeOverheadGb = Number((1.4 + modelBillions * 0.08).toFixed(1));
  const totalRamGb = Number((weightsGb + runtimeOverheadGb).toFixed(1));

  return {
    bytesPerParam: meta.bytes,
    weightsGb,
    runtimeOverheadGb,
    totalRamGb,
    qualityRetention: meta.quality,
    fitsLaptop16Gb: totalRamGb <= 13.5,
    fitsRtx24Gb: totalRamGb <= 23.0,
    fitsH10080Gb: totalRamGb <= 78.0,
  };
}

export interface SpeculativeResult {
  expectedTokensPerPass: number;
  netSpeedupX: number;
}

export function computeSpeculativeSpeedup(
  draftCount: number,
  acceptRatePct: number
): SpeculativeResult {
  const a = Math.max(0.1, Math.min(0.98, acceptRatePct / 100));
  // Expected accepted draft tokens + 1 guaranteed bonus/corrected token from target model
  let accepted = 0;
  for (let i = 1; i <= draftCount; i += 1) {
    accepted += Math.pow(a, i);
  }
  const expectedTokensPerPass = Number((accepted + 1).toFixed(2));
  // Small draft overhead (~12% per draft token)
  const passCost = 1 + draftCount * 0.09;
  const netSpeedupX = Number(Math.max(1, expectedTokensPerPass / passCost).toFixed(2));
  return { expectedTokensPerPass, netSpeedupX };
}

export interface CloudVsEdgeResult {
  cloudMonthlyUsd: number;
  webGpuMonthlyUsd: number;
  annualSavingsUsd: number;
}

export function compareCloudVsWebGpu(
  monthlyActiveUsers: number,
  reqsPerUserMonth: number
): CloudVsEdgeResult {
  // Assume ~1,500 input + 400 output tokens at Flash tier ($0.30/1M in, $1.20/1M out)
  const totalReqs = monthlyActiveUsers * reqsPerUserMonth;
  const costPerReq = (1500 * 0.3 + 400 * 1.2) / 1_000_000;
  const cloudMonthlyUsd = Math.round(totalReqs * costPerReq);
  return {
    cloudMonthlyUsd,
    webGpuMonthlyUsd: 0,
    annualSavingsUsd: cloudMonthlyUsd * 12,
  };
}
