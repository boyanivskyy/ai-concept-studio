import type { ConceptDefinition } from '../types';
import { RagConcept } from './RagConcept';

export const ragConcept: ConceptDefinition = {
  id: 'rag',
  number: '01',
  label: 'RAG',
  tagline: 'Retrieval-Augmented Generation from first principles to production.',
  status: 'available',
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
