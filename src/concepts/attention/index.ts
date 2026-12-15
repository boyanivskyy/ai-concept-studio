import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const AttentionConcept = lazy(() =>
  import('./AttentionConcept').then((m) => ({ default: m.AttentionConcept }))
);

export const attentionConcept: ConceptDefinition = {
  id: 'attention',
  number: '02',
  label: 'Attention',
  tagline:
    'Self-attention, Q/K/V matrices, multi-head projections, causal masking, and KV caching.',
  status: 'available',
  estimatedMinutes: 15,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'Self-Attention lets every token dynamically look at every other token in a sequence, weigh which ones matter right now, and blend their information into a context-aware representation.',
    mentalModels: [
      {
        title: 'Q / K / V = Soft Dictionary Lookup',
        summary:
          'Query = what this token is looking for; Key = what each token advertises; Value = the payload transferred once matched.',
      },
      {
        title: 'Multi-Head = Parallel Specialists',
        summary:
          'Instead of one blurred spotlight, splitting d_model into H heads lets the model track syntax, coreference, and semantics simultaneously.',
      },
      {
        title: 'Prefill (Compute) vs. Decode (Memory)',
        summary:
          'Prompt prefill runs in parallel across all tokens; token-by-token decode reuses cached K/V tensors so cost drops from O(N²) to O(N) per step.',
      },
    ],
    keyFormulas: [
      {
        label: 'Scaled Dot-Product Attention',
        formula: 'Attention(Q, K, V) = softmax((Q · K^T) / √d_k) · V',
        note: 'Dividing by √d_k keeps logit variance at ~1 so softmax does not saturate into vanishing gradients.',
      },
      {
        label: 'Causal Masking',
        formula: 'Mask[i, j] = -∞  for j > i   ->   exp(-∞) = 0',
        note: 'Prevents decoder LLMs (GPT, Gemini, Claude) from peeking at future tokens during training.',
      },
      {
        label: 'KV Cache Footprint (per token)',
        formula: '2 (K & V) × Layers × KV_Heads × Head_Dim × Bytes',
        note: 'GQA (Grouped-Query Attention) shrinks KV_Heads by 8×, unlocking 128k+ context windows.',
      },
    ],
    useWhen: [
      'Debugging long-context latency, TTFT, or "lost in the middle" quality drops.',
      'Sizing GPU VRAM for self-hosted LLMs (KV cache dominates at long context & high batch size).',
      'Choosing between Encoder (bidirectional, for embeddings/rerankers) and Decoder (causal, for generation) models.',
    ],
    avoidWhen: [
      'Assuming "1M context window" means free or uniform recall — attention still dilutes and costs grow with N.',
      'Re-sending changing prefixes on every request — breaks prefix KV caching.',
    ],
    failureModes: [
      {
        name: 'Softmax Saturation',
        symptom: 'Attention weights collapse to 0.999 on one token; gradients vanish during training.',
        fix: 'Scale dot products by 1 / √d_k (and use Pre-Norm + QK-Norm in modern architectures).',
      },
      {
        name: 'KV Cache OOM at Scale',
        symptom: 'Serving GPU runs out of memory under concurrent long-context users.',
        fix: 'Use GQA models, FP8/INT8 KV cache quantization, and PagedAttention (vLLM).',
      },
      {
        name: 'Attention Dilution ("Lost in the Middle")',
        symptom: 'Model misses facts buried in the middle of a 60k-token prompt.',
        fix: 'Retrieve focused top-K chunks (RAG) and place critical instructions at the start or end.',
      },
    ],
  },
  sections: [
    {
      id: 'why-attention',
      number: '01',
      level: 'Foundations',
      title: 'Why Attention Exists: Context Changes Meaning',
      shortTitle: 'Context & Spotlight',
    },
    {
      id: 'qkv',
      number: '02',
      level: 'Foundations',
      title: 'Query, Key, Value: The Soft Dictionary Lookup',
      shortTitle: 'Query, Key, Value',
    },
    {
      id: 'scaled-softmax',
      number: '03',
      level: 'Core Mechanics',
      title: 'Scaled Dot-Product Attention & Why √d_k Matters',
      shortTitle: 'Scaling & Softmax',
    },
    {
      id: 'multi-head',
      number: '04',
      level: 'Core Mechanics',
      title: 'Multi-Head Attention: Parallel Perspectives',
      shortTitle: 'Multi-Head Attention',
    },
    {
      id: 'causal-masking',
      number: '05',
      level: 'Deep Dive',
      title: 'Causal Masking & Positional Encoding (RoPE)',
      shortTitle: 'Causal Mask & RoPE',
    },
    {
      id: 'kv-cache',
      number: '06',
      level: 'Production',
      title: 'O(N²) Scaling, KV Caching, GQA & FlashAttention',
      shortTitle: 'O(N²) & KV Cache',
    },
  ],
  Component: AttentionConcept,
};
