import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const EvalsConcept = lazy(() =>
  import('./EvalsConcept').then((m) => ({ default: m.EvalsConcept }))
);

export const evalsConcept: ConceptDefinition = {
  id: 'evals',
  number: '05',
  label: 'Evals',
  tagline:
    'Golden datasets, CI regression gates, binary LLM-as-a-Judge, span waterfalls, and pass@k vs pass^k.',
  status: 'available',
  estimatedMinutes: 12,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'Evals are the automated test suite for probabilistic AI systems: combine deterministic code assertions, binary LLM-as-a-Judge rubrics, and span tracing so prompt or model changes never ship blind.',
    mentalModels: [
      {
        title: 'Eval Pyramid: Code First, Judge Second',
        summary:
          'Verify JSON schemas, latency, and citations in <1ms with code; reserve LLM-as-a-Judge for semantic faithfulness and nuance.',
      },
      {
        title: 'Binary Rubrics Beat 1–5 Scales',
        summary:
          'Unanchored 1–5 scores drift and reward polite fluff. Crisp Pass/Fail criteria align cleanly with human reviewers.',
      },
      {
        title: 'Trace Every Span',
        summary:
          'HTTP 200 logs hide where 3 seconds went. Span waterfalls separate Embedding, Search, Rerank, Prefill (TTFT), and Decode.',
      },
    ],
    keyFormulas: [
      {
        label: 'pass@k (At least 1 success in k tries)',
        formula: 'pass@k = 1 − (1 − p)^k',
        note: 'Measures capability when an automated verifier can pick the winning attempt.',
      },
      {
        label: 'pass^k (All k attempts succeed)',
        formula: 'pass^k = p^k',
        note: 'Measures real-world reliability across consecutive user interactions.',
      },
    ],
    useWhen: [
      'Before every prompt edit, model swap (Pro -> Flash), or RAG chunking change.',
      'Debugging "the AI feels slow" or "users saw a hallucination yesterday".',
      'Proving to stakeholders that a cheaper/faster model maintains quality.',
    ],
    avoidWhen: [
      'Relying solely on public academic leaderboards (MMLU) to pick your production model.',
      'Evaluating an LLM judge without ever calibrating it against human-labeled examples.',
    ],
    failureModes: [
      {
        name: 'Silent Prompt Regression',
        symptom: 'Fixing 1 formatting bug makes the model hallucinate on out-of-domain questions.',
        fix: 'Gate prompt/model PRs with a Golden Dataset CI check requiring 0 regressions.',
      },
      {
        name: 'Judge Verbosity Bias',
        symptom: 'LLM judge prefers longer, friendlier wrong answers over short, accurate ones.',
        fix: 'Use strict binary Pass/Fail rubrics grounded in source evidence and calibrate weekly.',
      },
      {
        name: 'Unobserved Latency Spike',
        symptom: 'Users bounce during a 3-second blank spinner.',
        fix: 'Instrument OpenTelemetry/Langfuse spans; attack TTFT with Prompt Caching and parallel retrieval.',
      },
    ],
  },
  sections: [
    {
      id: 'why-evals',
      number: '01',
      level: 'Foundations',
      title: 'Why Vibe-Checking Fails: Golden Datasets & CI Regression Gates',
      shortTitle: 'Golden Datasets',
    },
    {
      id: 'eval-pyramid',
      number: '02',
      level: 'Core Mechanics',
      title: 'The Eval Pyramid: Deterministic Code Checks + Binary LLM-as-a-Judge',
      shortTitle: 'LLM-as-a-Judge',
    },
    {
      id: 'observability',
      number: '03',
      level: 'Deep Dive',
      title: 'LLM Observability: Span Waterfalls, Prompts & Latency Debugging',
      shortTitle: 'Trace Waterfalls',
    },
    {
      id: 'pass-at-k',
      number: '04',
      level: 'Production',
      title: 'Measuring Consistency: pass@k vs. pass^k',
      shortTitle: 'pass@k vs pass^k',
    },
  ],
  Component: EvalsConcept,
};
