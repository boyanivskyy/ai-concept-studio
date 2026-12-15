import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const RagConcept = lazy(() =>
  import('./RagConcept').then((m) => ({ default: m.RagConcept }))
);

export const ragConcept: ConceptDefinition = {
  id: 'rag',
  number: '01',
  label: 'RAG',
  tagline: 'Retrieval-Augmented Generation from first principles to production.',
  status: 'available',
  estimatedMinutes: 14,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'RAG turns an LLM from a closed-book exam into an open-book exam by retrieving relevant private passages at query time and grounding generation in them.',
    mentalModels: [
      {
        title: 'Two Separate Pipelines',
        summary:
          'Offline Indexing (extract -> chunk -> embed -> index) prepares knowledge once; Online Querying (embed -> retrieve -> rerank -> generate) runs in milliseconds per question.',
      },
      {
        title: 'Embeddings = Semantic Coordinates',
        summary:
          'Sentences with similar meaning land close together in high-dimensional vector space; cosine similarity measures the angle between them.',
      },
      {
        title: 'Recall First, Precision Second',
        summary:
          'Use fast Hybrid Search (BM25 + Vectors via RRF) to fetch the Top-50 candidates, then a slower Cross-Encoder Reranker to pick the Top-5.',
      },
    ],
    keyFormulas: [
      {
        label: 'Cosine Similarity',
        formula: 'cos(A, B) = (A · B) / (||A|| · ||B||)',
        note: 'Ranges from -1 to +1. Independent of vector magnitude; captures directional meaning.',
      },
      {
        label: 'Reciprocal Rank Fusion (RRF)',
        formula: 'RRF(d) = Σ 1 / (k + rank_i(d))   (typically k = 60)',
        note: 'Merges BM25 and Vector rankings using rank positions only — avoids incompatible score scales.',
      },
      {
        label: 'RAG Evaluation Triad',
        formula: 'Context Relevance × Faithfulness × Answer Relevance',
        note: 'Isolates whether a failure came from retrieval (bad chunks) or generation (hallucination).',
      },
    ],
    useWhen: [
      'Knowledge changes frequently (docs, tickets, policies, prices).',
      'You need verifiable citations and source attribution.',
      'Data is private or access-controlled per user/tenant.',
    ],
    avoidWhen: [
      'Entire corpus fits cleanly in a single prompt with prompt caching.',
      'You want to change tone, formatting, or domain reasoning style (use Fine-Tuning).',
      'Task needs structured SQL aggregations over exact relational tables.',
    ],
    failureModes: [
      {
        name: 'Severed Context (Bad Chunking)',
        symptom: 'Retriever finds the right paragraph, but the key number or exception was cut into the next chunk.',
        fix: 'Use recursive/sentence-aware chunking with 10-20% overlap or parent-document retrieval.',
      },
      {
        name: 'Exact-Code Blindness',
        symptom: 'Vector search misses exact SKUs, error codes (ERR_429), or acronyms.',
        fix: 'Combine BM25 lexical search with dense vectors using RRF hybrid search.',
      },
      {
        name: 'Unfaithful Synthesis (Hallucination)',
        symptom: 'Retrieved chunks are correct, but the LLM invents extra claims or ignores them.',
        fix: 'Require inline citations, add an explicit "say I don\'t know" instruction, and monitor Faithfulness.',
      },
    ],
  },
  sections: [
    {
      id: 'why-rag',
      number: '01',
      level: 'Foundations',
      title: 'Why RAG Exists: The Open-Book Exam',
      shortTitle: 'Why RAG Exists',
    },
    {
      id: 'two-pipelines',
      number: '02',
      level: 'Foundations',
      title: 'The Two Pipelines: Offline Indexing vs. Online Querying',
      shortTitle: 'Two Pipelines',
    },
    {
      id: 'chunking',
      number: '03',
      level: 'Core Mechanics',
      title: 'Chunking: Cutting Documents Without Losing Meaning',
      shortTitle: 'Chunking & Overlap',
    },
    {
      id: 'embeddings',
      number: '04',
      level: 'Core Mechanics',
      title: 'Embeddings & Vector Space: Meaning as Geometry',
      shortTitle: 'Vector Space & Cosine',
    },
    {
      id: 'hybrid-search',
      number: '05',
      level: 'Deep Dive',
      title: 'Retrieval at Scale: HNSW Graphs & Hybrid Search (BM25 + RRF)',
      shortTitle: 'HNSW & Hybrid RRF',
    },
    {
      id: 'reranking',
      number: '06',
      level: 'Deep Dive',
      title: 'Two-Stage Retrieval: Cross-Encoder Reranking & Prompt Design',
      shortTitle: 'Reranking & Prompts',
    },
    {
      id: 'production',
      number: '07',
      level: 'Production',
      title: 'Beyond Naive RAG: Advanced Patterns & The Evaluation Triad',
      shortTitle: 'Patterns & RAG Triad',
    },
  ],
  Component: RagConcept,
};
