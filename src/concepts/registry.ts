import type { ConceptDefinition } from './types';
import { ragConcept } from './rag';
import { attentionConcept } from './attention';
import { agentsConcept } from './agents';
import { tokenizationConcept } from './tokenization';
import { evalsConcept } from './evals';
import { streamingConcept } from './streaming';
import { finetuningConcept } from './finetuning';
import { mcpConcept } from './mcp';
import { inferenceConcept } from './inference';

/**
 * Central registry of all interactive AI concept monographs.
 * Every concept is lazy-loaded via React.lazy for instant startup.
 */
export const CONCEPTS: ConceptDefinition[] = [
  ragConcept,
  attentionConcept,
  agentsConcept,
  tokenizationConcept,
  evalsConcept,
  streamingConcept,
  finetuningConcept,
  mcpConcept,
  inferenceConcept,
];
