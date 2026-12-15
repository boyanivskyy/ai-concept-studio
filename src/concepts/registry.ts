import type { ConceptDefinition } from './types';
import { ragConcept } from './rag';
import { attentionConcept } from './attention';
import { agentsConcept } from './agents';
import { tokenizationConcept } from './tokenization';
import { evalsConcept } from './evals';

/**
 * Central registry of top-level concept tabs.
 * To add a new concept, create `src/concepts/<id>/` and append it here.
 */
export const CONCEPTS: ConceptDefinition[] = [
  ragConcept,
  attentionConcept,
  agentsConcept,
  tokenizationConcept,
  evalsConcept,
];
