import type { ConceptDefinition } from '../types';
import { AttentionConcept } from './AttentionConcept';

export const attentionConcept: ConceptDefinition = {
  id: 'attention',
  number: '02',
  label: 'Attention',
  tagline:
    'Self-attention, Q/K/V matrices, multi-head projections, causal masking, and KV caching.',
  status: 'available',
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
