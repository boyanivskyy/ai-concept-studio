import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const InferenceConcept = lazy(() =>
  import('./InferenceConcept').then((m) => ({ default: m.InferenceConcept }))
);

export const inferenceConcept: ConceptDefinition = {
  id: 'inference',
  number: '09',
  label: 'Inference & Edge',
  tagline:
    'FP16 -> INT4 quantization, GPU VRAM math, speculative decoding, and local WebGPU browser AI.',
  status: 'available',
  estimatedMinutes: 10,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'LLM decoding is bottlenecked by GPU memory bandwidth: 4-bit quantization shrinks weights 4×, Speculative Decoding multiplies speed 2–3× losslessly, and WebGPU brings small models directly into the browser at $0 API cost.',
    mentalModels: [
      {
        title: 'Quantization = Smaller Grid, Same Meaning',
        summary:
          'Q4_K_M / NF4 cuts 14B weights from 28 GB to ~8 GB with ~98.5% quality — fitting on a 16 GB laptop and decoding 3× faster.',
      },
      {
        title: 'Speculative Decoding = Draft Cheap, Verify Parallel',
        summary:
          'Tiny draft model guesses 4–5 tokens; big model verifies all 5 in 1 memory pass for mathematically identical output at 2.5× speed.',
      },
      {
        title: 'Hybrid Edge + Cloud',
        summary:
          'Run privacy-sensitive, offline, high-frequency micro-tasks in browser WebGPU ($0); route hard reasoning to Cloud Frontier APIs.',
      },
    ],
    keyFormulas: [
      {
        label: 'Model Weight VRAM Rule',
        formula: 'FP16 ≈ 2 GB/B  |  INT8 ≈ 1 GB/B  |  Q4 ≈ 0.56 GB/B',
        note: 'Plus ~1.5–4 GB overhead for KV cache and activations.',
      },
    ],
    useWhen: [
      'Sizing GPUs for self-hosted open-weights models (Llama, Qwen, DeepSeek).',
      'Evaluating browser WebGPU / Transformers.js for $0-cost offline or privacy-first UX.',
    ],
    avoidWhen: [
      'Pushing quantization down to 2-bit on coding/math models (sharp quality cliff).',
      'Downloading a 4 GB browser model just to classify a single one-off form field.',
    ],
    failureModes: [
      {
        name: '2-Bit Brain Damage',
        symptom: 'Model loops, forgets instructions, or breaks JSON syntax at Q2.',
        fix: 'Stay at Q4_K_M or higher (FP8/INT8) for production reliability.',
      },
      {
        name: 'Cold-Start Browser Download UX',
        symptom: 'First-time user waits 30 seconds for WebGPU weights without feedback.',
        fix: 'Show a progress bar, cache weights in IndexedDB/CacheStorage, and fall back gracefully to Cloud API.',
      },
    ],
  },
  sections: [
    {
      id: 'quantization',
      number: '01',
      level: 'Foundations',
      title: 'Quantization: How 4-Bit Weights Shrink Models by 4×',
      shortTitle: 'Quantization & VRAM',
    },
    {
      id: 'speculative-decoding',
      number: '02',
      level: 'Core Mechanics',
      title: 'Speculative Decoding: Draft Small, Verify Big in Parallel',
      shortTitle: 'Speculative Decode',
    },
    {
      id: 'webgpu-local',
      number: '03',
      level: 'Production',
      title: 'Local & Browser AI (WebGPU / Transformers.js): The Frontend Superpower',
      shortTitle: 'Browser WebGPU AI',
    },
  ],
  Component: InferenceConcept,
};
