import type { ConceptDefinition } from './types';
import { ragConcept } from './rag';

/**
 * Central registry of top-level concept tabs.
 * To add a new concept, create `src/concepts/<id>/` and append it here.
 */
export const CONCEPTS: ConceptDefinition[] = [
  ragConcept,
  {
    id: 'attention',
    number: '02',
    label: 'Attention',
    tagline:
      'Self-attention, Q/K/V matrices, multi-head projections, and KV caching.',
    status: 'coming-soon',
    sections: [],
  },
  {
    id: 'agents',
    number: '03',
    label: 'AI Agents',
    tagline:
      'Tool calling, ReAct loops, memory architectures, and multi-agent orchestration.',
    status: 'coming-soon',
    sections: [],
  },
];
