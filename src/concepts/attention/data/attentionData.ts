/* ---------- 01: Context & Pronoun Spotlight ---------- */
export interface SpotlightSentence {
  id: string;
  label: string;
  tokens: string[];
  defaultFocusIndex: number;
  /** For each focus token index, attention weights over all tokens */
  weightsByFocus: Record<number, number[]>;
  explanationByFocus: Record<number, string>;
}

export const SPOTLIGHT_SENTENCES: SpotlightSentence[] = [
  {
    id: 'tired',
    label: '“...because it was too tired”',
    tokens: ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'],
    defaultFocusIndex: 8, // "it"
    weightsByFocus: {
      8: [0.02, 0.56, 0.02, 0.02, 0.04, 0.01, 0.06, 0.03, 0.06, 0.02, 0.03, 0.13],
      11: [0.01, 0.44, 0.02, 0.03, 0.04, 0.01, 0.02, 0.03, 0.28, 0.03, 0.05, 0.04],
      4: [0.02, 0.34, 0.06, 0.14, 0.08, 0.02, 0.28, 0.02, 0.01, 0.01, 0.01, 0.01],
    },
    explanationByFocus: {
      8: 'Because the sentence ends with "tired", attention routes 56% of "it" directly back to "animal" (and 13% to "tired") — resolving the pronoun accurately.',
      11: '"tired" strongly attends to "animal" (44%) and "it" (28%) because fatigue is a property of living creatures, not streets.',
      4: 'The verb "cross" links its subject "animal" (34%), its negation "not" (14%), and its object "street" (28%).',
    },
  },
  {
    id: 'wide',
    label: '“...because it was too wide”',
    tokens: ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide'],
    defaultFocusIndex: 8, // "it"
    weightsByFocus: {
      8: [0.01, 0.07, 0.02, 0.02, 0.05, 0.02, 0.54, 0.03, 0.06, 0.02, 0.03, 0.13],
      11: [0.01, 0.05, 0.02, 0.02, 0.06, 0.02, 0.48, 0.02, 0.22, 0.03, 0.04, 0.03],
      4: [0.02, 0.32, 0.06, 0.14, 0.08, 0.02, 0.30, 0.02, 0.01, 0.01, 0.01, 0.01],
    },
    explanationByFocus: {
      8: 'Changing just ONE word ("tired" -> "wide") flips attention completely: "it" now sends 54% weight to "street" instead of "animal"!',
      11: '"wide" attends strongly to "street" (48%) and "it" (22%), pulling spatial geometry into the representation.',
      4: '"cross" connects "animal", "not", and "street" to capture the blocked action.',
    },
  },
  {
    id: 'river-bank',
    label: '“...sat by the river bank”',
    tokens: ['She', 'sat', 'quietly', 'by', 'the', 'muddy', 'river', 'bank', 'at', 'sunset'],
    defaultFocusIndex: 7, // "bank"
    weightsByFocus: {
      7: [0.02, 0.07, 0.02, 0.04, 0.02, 0.18, 0.51, 0.07, 0.02, 0.05],
      1: [0.42, 0.10, 0.16, 0.05, 0.02, 0.03, 0.08, 0.10, 0.01, 0.03],
    },
    explanationByFocus: {
      7: 'By itself, "bank" is ambiguous (finance vs. geography). Attending 51% to "river" and 18% to "muddy" locks its meaning to a shoreline.',
      1: '"sat" links to its subject "She" (42%) and manner "quietly" (16%).',
    },
  },
];

/* ---------- 02: Q / K / V Workbench ---------- */
export interface QkvToken {
  word: string;
  role: string;
  keyVec: [number, number, number];
  valueLabel: string;
}

export interface QkvQueryPreset {
  id: string;
  token: string;
  intent: string;
  queryVec: [number, number, number];
}

export const QKV_TOKENS: QkvToken[] = [
  { word: 'The', role: 'Determiner', keyVec: [0.1, 0.1, 0.2], valueLabel: 'definite article' },
  { word: 'dog', role: 'Living Noun', keyVec: [0.95, 0.2, 0.1], valueLabel: 'canine agent (animate)' },
  { word: 'chased', role: 'Action Verb', keyVec: [0.25, 0.9, 0.2], valueLabel: 'pursuit action (past)' },
  { word: 'the', role: 'Determiner', keyVec: [0.1, 0.1, 0.2], valueLabel: 'definite article' },
  { word: 'red', role: 'Color Adj.', keyVec: [0.15, 0.15, 0.95], valueLabel: 'crimson attribute' },
  { word: 'ball', role: 'Object Noun', keyVec: [0.65, 0.35, 0.85], valueLabel: 'round toy (inanimate)' },
];

export const QKV_QUERY_PRESETS: QkvQueryPreset[] = [
  {
    id: 'who-acted',
    token: 'chased',
    intent: 'Looking for an animate subject ("Who did the chasing?")',
    queryVec: [0.95, 0.15, 0.05],
  },
  {
    id: 'what-color',
    token: 'ball',
    intent: 'Looking for descriptive visual modifiers ("What kind of ball?")',
    queryVec: [0.1, 0.1, 0.98],
  },
  {
    id: 'what-action',
    token: 'dog',
    intent: 'Looking for the verb it is performing ("What did the dog do?")',
    queryVec: [0.2, 0.95, 0.1],
  },
];

/* ---------- 03: Scaled Dot-Product Base Scores ---------- */
export const SCALED_SOFTMAX_TOKENS = ['animal', 'street', 'tired', 'cross', 'the'];
export const SCALED_SOFTMAX_BASE_SCORES = [1.45, 0.82, 0.95, 0.40, 0.12];

/* ---------- 04: Multi-Head Attention Matrices ---------- */
export const MULTIHEAD_TOKENS = ['The', 'engineer', 'fixed', 'the', 'bug', 'she', 'found'];

export interface AttentionHeadData {
  id: string;
  label: string;
  specialty: string;
  description: string;
  /** Row i = query token i attending to key token j */
  matrix: number[][];
}

export const MULTIHEAD_DATA: AttentionHeadData[] = [
  {
    id: 'coref',
    label: 'Head 1 · Pronoun & Identity',
    specialty: 'Coreference',
    description:
      'Specializes in linking pronouns ("she") back to the exact person ("engineer") and linking "found" back to "bug".',
    matrix: [
      [0.70, 0.20, 0.03, 0.02, 0.02, 0.02, 0.01],
      [0.12, 0.65, 0.08, 0.02, 0.04, 0.06, 0.03],
      [0.04, 0.42, 0.18, 0.04, 0.24, 0.04, 0.04],
      [0.05, 0.05, 0.05, 0.60, 0.20, 0.03, 0.02],
      [0.02, 0.06, 0.14, 0.16, 0.48, 0.04, 0.10],
      [0.02, 0.72, 0.06, 0.02, 0.04, 0.10, 0.04],
      [0.02, 0.18, 0.08, 0.02, 0.46, 0.16, 0.08],
    ],
  },
  {
    id: 'syntax',
    label: 'Head 2 · Subject <-> Verb Syntax',
    specialty: 'Grammar',
    description:
      'Focuses on grammatical structure: verbs ("fixed", "found") attend tightly to their subjects and direct objects.',
    matrix: [
      [0.35, 0.55, 0.04, 0.02, 0.02, 0.01, 0.01],
      [0.08, 0.24, 0.54, 0.02, 0.06, 0.03, 0.03],
      [0.03, 0.46, 0.10, 0.03, 0.34, 0.02, 0.02],
      [0.02, 0.04, 0.08, 0.28, 0.54, 0.02, 0.02],
      [0.02, 0.08, 0.48, 0.10, 0.16, 0.04, 0.12],
      [0.02, 0.16, 0.10, 0.02, 0.06, 0.14, 0.50],
      [0.02, 0.08, 0.12, 0.02, 0.34, 0.36, 0.06],
    ],
  },
  {
    id: 'local',
    label: 'Head 3 · Local Neighbors',
    specialty: 'Positional Window',
    description:
      'Tracks immediate left/right neighbors so multi-word phrases ("The engineer", "the bug") fuse smoothly.',
    matrix: [
      [0.50, 0.42, 0.05, 0.01, 0.01, 0.01, 0.00],
      [0.38, 0.34, 0.24, 0.02, 0.01, 0.01, 0.00],
      [0.04, 0.36, 0.30, 0.24, 0.04, 0.01, 0.01],
      [0.01, 0.03, 0.26, 0.32, 0.34, 0.03, 0.01],
      [0.01, 0.01, 0.04, 0.34, 0.32, 0.25, 0.03],
      [0.00, 0.01, 0.02, 0.04, 0.32, 0.31, 0.30],
      [0.00, 0.01, 0.01, 0.02, 0.06, 0.45, 0.45],
    ],
  },
];

/* ---------- 05: Causal Masking Tokens ---------- */
export const CAUSAL_TOKENS = ['RAG', 'retrieves', 'facts', 'before', 'generating'];
export const CAUSAL_RAW_LOGITS = [
  [1.8, 0.6, 0.9, 0.3, 0.7],
  [1.4, 1.2, 1.6, 0.4, 0.8],
  [1.1, 1.5, 1.3, 0.5, 1.2],
  [0.5, 0.9, 1.3, 1.1, 1.7],
  [1.3, 1.0, 1.6, 0.8, 1.2],
];
