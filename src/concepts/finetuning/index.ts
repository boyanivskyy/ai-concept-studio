import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const FineTuningConcept = lazy(() =>
  import('./FineTuningConcept').then((m) => ({ default: m.FineTuningConcept }))
);

export const finetuningConcept: ConceptDefinition = {
  id: 'finetuning',
  number: '07',
  label: 'Fine-Tuning',
  tagline:
    'Prompting vs. RAG vs. Fine-Tuning, SFT/RLHF/DPO, LoRA & QLoRA adapters, and Test-Time Reasoning.',
  status: 'available',
  estimatedMinutes: 11,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'Use Prompting for speed, RAG for fresh permissioned facts, Fine-Tuning (LoRA) to teach strict style/syntax or distill high-volume tasks onto tiny models, and Reasoning budgets for hard verifiable problems.',
    mentalModels: [
      {
        title: 'RAG = Knowledge; Fine-Tuning = Behavior',
        summary:
          'Never fine-tune to memorize changing docs or enforce ACLs. Fine-tune to internalize house style, DSL syntax, or slash cost at 1M reqs/day.',
      },
      {
        title: 'LoRA = Low-Rank Diff Patch',
        summary:
          'Freeze base weights W and learn tiny A × B matrices (<1% params). Merge W + A·B before serving for zero extra latency.',
      },
      {
        title: 'Test-Time Compute = Dynamic Thinking Budget',
        summary:
          'RLVR-trained reasoning models trade extra output thinking tokens for big accuracy gains on hard coding/math — route trivial tasks to 0 thinking tokens.',
      },
    ],
    keyFormulas: [
      {
        label: 'LoRA Merged Weight Matrix',
        formula: 'W_merged = W_base + (α / r) · (A · B)',
        note: 'Same matrix dimensions as W_base -> zero serving latency penalty.',
      },
      {
        label: 'Full Fine-Tuning VRAM Rule of Thumb',
        formula: 'Full FT ≈ 16 GB per 1B params  |  QLoRA ≈ 0.65 GB per 1B params',
        note: 'QLoRA lets a 14B model fine-tune on a single 24 GB GPU.',
      },
    ],
    useWhen: [
      'Distilling a costly Frontier prompt into a tiny, ultra-fast model at high volume.',
      'Teaching strict proprietary DSL syntax, tone, or complex formatting rules.',
      'Allocating thinking tokens for hard multi-step debugging, planning, or math.',
    ],
    avoidWhen: [
      'Shipping a Week-1 MVP before you have a clean golden eval dataset.',
      'Injecting rapidly changing facts, pricing, or per-user private documents (use RAG).',
    ],
    failureModes: [
      {
        name: 'Fine-Tuning for Stale Facts',
        symptom: 'Model still quotes last quarter’s pricing and cannot cite sources.',
        fix: 'Move factual knowledge out of weights into a Hybrid RAG index.',
      },
      {
        name: 'Catastrophic Forgetting / Noisy Data',
        symptom: 'Fine-tuned model gets good at 1 format but loses general reasoning.',
        fix: 'Use low-rank LoRA, mix in general instruction data, and curate 500+ high-quality examples.',
      },
      {
        name: 'Overthinking Trivial Requests',
        symptom: 'Simple classification takes 8 seconds and costs 5× more.',
        fix: 'Set thinkingBudget = 0 or route simple tasks to a fast non-thinking Flash tier.',
      },
    ],
  },
  sections: [
    {
      id: 'strategy-matrix',
      number: '01',
      level: 'Foundations',
      title: 'Prompting vs. RAG vs. Fine-Tuning: Picking the Right Lever',
      shortTitle: 'Prompt vs RAG vs FT',
    },
    {
      id: 'post-training-lora',
      number: '02',
      level: 'Core Mechanics',
      title: 'How Models Become Assistants: SFT, Preference Tuning & LoRA',
      shortTitle: 'SFT, DPO & LoRA',
    },
    {
      id: 'reasoning-models',
      number: '03',
      level: 'Production',
      title: 'Reasoning Models & Test-Time Compute (RLVR)',
      shortTitle: 'Reasoning Models',
    },
  ],
  Component: FineTuningConcept,
};
