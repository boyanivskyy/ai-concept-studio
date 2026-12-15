import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const TokenizationConcept = lazy(() =>
  import('./TokenizationConcept').then((m) => ({
    default: m.TokenizationConcept,
  }))
);

export const tokenizationConcept: ConceptDefinition = {
  id: 'tokenization',
  number: '04',
  label: 'Tokenization',
  tagline:
    'BPE subwords, logits, temperature & Top-P sampling, constrained JSON decoding, and token economics.',
  status: 'available',
  estimatedMinutes: 12,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'LLMs translate text into BPE integer IDs, predict a probability distribution over 100k+ next tokens via Softmax, and sample one token at a time — with optional -∞ grammar masks for guaranteed JSON.',
    mentalModels: [
      {
        title: 'BPE = Compression, Not Spelling',
        summary:
          'Common words compress to 1 token; rare words, numbers, and emojis split into subwords or UTF-8 bytes — hiding individual letters from the model.',
      },
      {
        title: 'Temperature Sharpens or Flattens Logits',
        summary:
          'Dividing logits by T before Softmax controls randomness: T=0 is greedy argmax; Top-P dynamically trims the nonsense tail.',
      },
      {
        title: 'Constrained Decoding = Grammar Bitmask',
        summary:
          'Structured JSON mode sets illegal tokens to logit = -∞ before Softmax, making schema violations impossible without retries.',
      },
    ],
    keyFormulas: [
      {
        label: 'Temperature-Scaled Softmax',
        formula: 'P(i) = exp(logit_i / T) / Σ exp(logit_j / T)',
        note: 'Lower T amplifies the leader; higher T flattens probabilities toward uniform.',
      },
      {
        label: 'English Token Ratio',
        formula: '1 token ≈ 4 chars ≈ 0.75 words  (2–4× worse for CJK / Cyrillic / Emoji)',
        note: 'Always count real tokens with the model tokenizer when budgeting context limits.',
      },
      {
        label: 'Streaming Latency Budget',
        formula: 'Total Time = TTFT (Prefill) + (Output Tokens / TPS)',
        note: 'Users perceive TTFT as responsiveness and TPS as fluidity.',
      },
    ],
    useWhen: [
      'Setting T=0 + JSON Schema for reliable API extraction, form filling, or UI state generation.',
      'Estimating context-window limits, streaming latency (TTFT/TPS), and monthly unit economics.',
      'Debugging weird LLM blind spots (letter counting, digit math, non-English cost spikes).',
    ],
    avoidWhen: [
      'Prompt-begging for JSON when your provider supports native Structured Outputs.',
      'Setting both very high Temperature AND Top-P = 1.0 in factual apps (invites tail hallucinations).',
    ],
    failureModes: [
      {
        name: 'Broken JSON.parse() in Production',
        symptom: 'Model wraps JSON in ```json fences or invents an invalid enum string.',
        fix: 'Enable native Constrained Decoding / JSON Schema mode instead of regex stripping.',
      },
      {
        name: 'Runaway Output / Thinking Bill',
        symptom: 'Monthly API spend spikes 5× because output + hidden reasoning tokens dominate.',
        fix: 'Set explicit max_output_tokens / thinking budgets and route simple tasks to Flash/Mini models.',
      },
      {
        name: 'Multilingual Context Overflow',
        symptom: 'Non-English user input hits context limits at half the expected character count.',
        fix: 'Measure real token counts (not string.length) and account for UTF-8 byte expansion.',
      },
    ],
  },
  sections: [
    {
      id: 'why-tokens',
      number: '01',
      level: 'Foundations',
      title: 'Why Tokens Exist: Neither Characters Nor Whole Words',
      shortTitle: 'BPE & Subwords',
    },
    {
      id: 'logits-softmax',
      number: '02',
      level: 'Core Mechanics',
      title: 'Logits, Softmax & Sampling: Temperature, Top-K and Top-P',
      shortTitle: 'Logits & Sampling',
    },
    {
      id: 'constrained-decoding',
      number: '03',
      level: 'Deep Dive',
      title: 'Constrained Decoding: How Structured JSON Works Under the Hood',
      shortTitle: 'Constrained JSON',
    },
    {
      id: 'streaming-economics',
      number: '04',
      level: 'Production',
      title: 'Streaming UX (TTFT vs. TPS) & Token Unit Economics',
      shortTitle: 'Streaming & Cost',
    },
  ],
  Component: TokenizationConcept,
};
