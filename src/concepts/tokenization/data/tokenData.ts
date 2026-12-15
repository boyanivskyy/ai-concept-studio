import type { LogitCandidate, PricingTier } from '../engine/tokenMath';

export interface BpePreset {
  id: string;
  label: string;
  text: string;
  insight: string;
}

export const BPE_PRESETS: BpePreset[] = [
  {
    id: 'strawberry',
    label: 'The "strawberry" Trap',
    text: 'How many r letters are in strawberry?',
    insight:
      'The model never sees individual characters s-t-r-a-w-b-e-r-r-y — it sees 3 opaque token IDs: ["str", "aw", "berry"]. That is why early LLMs famously miscounted the 3 r’s!',
  },
  {
    id: 'code-nums',
    label: 'TypeScript & Numbers',
    text: 'const total = 129482 + 9500;',
    insight:
      'Notice how 129482 splits into ["129", "482"] (3-digit chunks) and 9500 into ["950", "0"]. Because numbers are sliced arbitrarily, pure LLM arithmetic without a calculator tool is fragile.',
  },
  {
    id: 'multilingual',
    label: 'Multilingual & Emoji',
    text: 'Hello world! Привіт 🚀',
    insight:
      'Common English words compress to ~1 token each, while non-Latin scripts and emojis expand into multiple UTF-8 byte tokens — costing 2–4× more context and latency.',
  },
  {
    id: 'json-payload',
    label: 'JSON Overhead',
    text: '{"status": "ok", "retries": 3}',
    insight:
      'Quotes, colons, braces, and spaces each burn tokens. Verbose JSON keys across 200 items can silently eat 40% of your context budget.',
  },
];

export const DECODING_PROMPT = 'const response = await fetch("/api/users");\n// Next token after "The deploy failed because of a ":';

export const DECODING_CANDIDATES: LogitCandidate[] = [
  { token: 'timeout', logit: 6.4, note: 'Most probable technical cause' },
  { token: 'missing', logit: 5.9, note: 'Common config / env-var failure' },
  { token: 'broken', logit: 5.1, note: 'Plausible general cause' },
  { token: 'stale', logit: 4.5, note: 'Cache / lockfile issue' },
  { token: 'race', logit: 3.9, note: 'Concurrency bug' },
  { token: 'cosmic', logit: 1.8, note: 'Creative / unlikely' },
  { token: 'banana', logit: -0.4, note: 'Nonsensical tail token' },
];

export interface ConstrainedStep {
  step: number;
  generatedSoFar: string;
  grammarExpects: string;
  candidates: Array<{
    token: string;
    rawProb: number;
    validInSchema: boolean;
    reason: string;
  }>;
  chosenUnconstrained: string;
  chosenConstrained: string;
}

export const CONSTRAINED_JSON_STEPS: ConstrainedStep[] = [
  {
    step: 1,
    generatedSoFar: '',
    grammarExpects: 'Must start with opening brace "{" (no markdown fences or prose)',
    candidates: [
      { token: 'Sure', rawProb: 0.44, validInSchema: false, reason: 'Masked (-∞): chat prose breaks JSON.parse()' },
      { token: '```json', rawProb: 0.31, validInSchema: false, reason: 'Masked (-∞): markdown fence is invalid JSON' },
      { token: '{', rawProb: 0.21, validInSchema: true, reason: 'Allowed by JSON grammar -> renormalized to 100%' },
      { token: '[', rawProb: 0.04, validInSchema: false, reason: 'Masked (-∞): schema expects object, not array' },
    ],
    chosenUnconstrained: 'Sure',
    chosenConstrained: '{',
  },
  {
    step: 2,
    generatedSoFar: '{"severity": ',
    grammarExpects: 'Enum field "severity" must be one of "low" | "medium" | "high"',
    candidates: [
      { token: '"critical"', rawProb: 0.52, validInSchema: false, reason: 'Masked (-∞): not in enum ["low","medium","high"]' },
      { token: '"high"', rawProb: 0.34, validInSchema: true, reason: 'Allowed enum value -> promoted to #1' },
      { token: '"medium"', rawProb: 0.10, validInSchema: true, reason: 'Allowed enum value' },
      { token: '1', rawProb: 0.04, validInSchema: false, reason: 'Masked (-∞): wrong type (number instead of string)' },
    ],
    chosenUnconstrained: '"critical"',
    chosenConstrained: '"high"',
  },
  {
    step: 3,
    generatedSoFar: '{"severity": "high", "retryable": ',
    grammarExpects: 'Boolean field "retryable" must be literal true or false',
    candidates: [
      { token: '"yes"', rawProb: 0.38, validInSchema: false, reason: 'Masked (-∞): string violates boolean type' },
      { token: 'true', rawProb: 0.46, validInSchema: true, reason: 'Allowed boolean literal' },
      { token: 'false', rawProb: 0.13, validInSchema: true, reason: 'Allowed boolean literal' },
      { token: 'null', rawProb: 0.03, validInSchema: false, reason: 'Masked (-∞): field is required & non-nullable' },
    ],
    chosenUnconstrained: 'true',
    chosenConstrained: 'true',
  },
  {
    step: 4,
    generatedSoFar: '{"severity": "high", "retryable": true',
    grammarExpects: 'All required keys emitted — must close object with "}"',
    candidates: [
      { token: '}', rawProb: 0.64, validInSchema: true, reason: 'Allowed: closes valid JSON object cleanly' },
      { token: ', "notes":', rawProb: 0.29, validInSchema: false, reason: 'Masked (-∞): additionalProperties: false' },
      { token: ' // done', rawProb: 0.07, validInSchema: false, reason: 'Masked (-∞): comments are illegal in JSON' },
    ],
    chosenUnconstrained: ', "notes":',
    chosenConstrained: '}',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'flash',
    label: 'Fast / Mini Tier',
    inputPer1M: 0.3,
    cachedInputPer1M: 0.03,
    outputPer1M: 1.2,
  },
  {
    id: 'pro',
    label: 'Frontier / Pro Tier',
    inputPer1M: 2.5,
    cachedInputPer1M: 0.25,
    outputPer1M: 10.0,
  },
];
