export interface GoldenCase {
  id: string;
  category: 'Core' | 'Edge Case' | 'Safety' | 'Format';
  input: string;
  expectedRule: string;
  v1Pass: boolean;
  v2Pass: boolean;
  v3Pass: boolean;
  v1Note: string;
  v2Note: string;
  v3Note: string;
}

export type PromptVersion = 'v1' | 'v2' | 'v3';

export interface EvalSuiteSummary {
  passed: number;
  total: number;
  passRatePct: number;
  regressionsFromV1: number;
  improvementsFromV1: number;
  ciVerdict: 'ship' | 'block';
}

export function evaluatePromptVersion(
  cases: GoldenCase[],
  version: PromptVersion,
  minPassRatePct = 85
): EvalSuiteSummary {
  let passed = 0;
  let regressionsFromV1 = 0;
  let improvementsFromV1 = 0;

  for (const c of cases) {
    const cur =
      version === 'v1' ? c.v1Pass : version === 'v2' ? c.v2Pass : c.v3Pass;
    if (cur) passed += 1;
    if (c.v1Pass && !cur) regressionsFromV1 += 1;
    if (!c.v1Pass && cur) improvementsFromV1 += 1;
  }

  const total = cases.length;
  const passRatePct = total > 0 ? Math.round((passed / total) * 100) : 0;
  const ciVerdict =
    passRatePct >= minPassRatePct && regressionsFromV1 === 0 ? 'ship' : 'block';

  return {
    passed,
    total,
    passRatePct,
    regressionsFromV1,
    improvementsFromV1,
    ciVerdict,
  };
}

export interface TraceSpan {
  id: string;
  label: string;
  stage: 'retrieval' | 'llm-prefill' | 'llm-decode' | 'tool';
  startMs: number;
  durationMs: number;
  costUsd: number;
  note: string;
}

export interface TraceOptimizations {
  promptCaching: boolean;
  parallelRetrieval: boolean;
  smallerRerankTopK: boolean;
}

export interface TraceSummary {
  spans: TraceSpan[];
  totalMs: number;
  ttftMs: number;
  totalCostUsd: number;
  bottleneckLabel: string;
}

export function simulateTraceWaterfall(opts: TraceOptimizations): TraceSummary {
  const embedMs = 95;
  const vectorMs = 140;
  const bm25Ms = 110;
  const rerankMs = opts.smallerRerankTopK ? 160 : 520;
  const prefillMs = opts.promptCaching ? 240 : 1180;
  const decodeMs = 940;

  const spans: TraceSpan[] = [];
  let cursor = 0;

  spans.push({
    id: 'embed',
    label: '1. Query Embedding',
    stage: 'retrieval',
    startMs: cursor,
    durationMs: embedMs,
    costUsd: 0.00004,
    note: 'Convert user query to 1536-dim float vector',
  });
  cursor += embedMs;

  if (opts.parallelRetrieval) {
    spans.push({
      id: 'vector',
      label: '2a. HNSW Vector Search (parallel)',
      stage: 'retrieval',
      startMs: cursor,
      durationMs: vectorMs,
      costUsd: 0.00005,
      note: 'Runs concurrently with BM25 via Promise.all()',
    });
    spans.push({
      id: 'bm25',
      label: '2b. BM25 Lexical Search (parallel)',
      stage: 'retrieval',
      startMs: cursor,
      durationMs: bm25Ms,
      costUsd: 0.00002,
      note: 'Finishes inside the same parallel window',
    });
    cursor += Math.max(vectorMs, bm25Ms);
  } else {
    spans.push({
      id: 'vector',
      label: '2a. HNSW Vector Search',
      stage: 'retrieval',
      startMs: cursor,
      durationMs: vectorMs,
      costUsd: 0.00005,
      note: 'Sequential await before BM25',
    });
    cursor += vectorMs;
    spans.push({
      id: 'bm25',
      label: '2b. BM25 Lexical Search',
      stage: 'retrieval',
      startMs: cursor,
      durationMs: bm25Ms,
      costUsd: 0.00002,
      note: 'Waited unnecessarily for vector search',
    });
    cursor += bm25Ms;
  }

  spans.push({
    id: 'rerank',
    label: opts.smallerRerankTopK
      ? '3. Cross-Encoder Rerank (Top-15)'
      : '3. Cross-Encoder Rerank (Top-60)',
    stage: 'tool',
    startMs: cursor,
    durationMs: rerankMs,
    costUsd: opts.smallerRerankTopK ? 0.0002 : 0.0008,
    note: opts.smallerRerankTopK
      ? 'Lean candidate pool keeps reranking crisp'
      : 'Reranking 60 long chunks adds half a second',
  });
  cursor += rerankMs;

  spans.push({
    id: 'prefill',
    label: opts.promptCaching
      ? '4. LLM Prefill (Cached Prefix -> TTFT)'
      : '4. LLM Prefill (Cold 8k Prompt -> TTFT)',
    stage: 'llm-prefill',
    startMs: cursor,
    durationMs: prefillMs,
    costUsd: opts.promptCaching ? 0.0024 : 0.018,
    note: opts.promptCaching
      ? 'Reused precomputed KV Cache for system prompt + docs'
      : 'Recomputing full attention over 8,000 input tokens',
  });
  cursor += prefillMs;
  const ttftMs = cursor;

  spans.push({
    id: 'decode',
    label: '5. LLM Token Decode Stream (~180 tok)',
    stage: 'llm-decode',
    startMs: cursor,
    durationMs: decodeMs,
    costUsd: 0.0045,
    note: 'Streamed incrementally via SSE to the browser',
  });
  cursor += decodeMs;

  const totalCostUsd = spans.reduce((s, sp) => s + sp.costUsd, 0);
  const slowest = [...spans].sort((a, b) => b.durationMs - a.durationMs)[0];

  return {
    spans,
    totalMs: cursor,
    ttftMs,
    totalCostUsd,
    bottleneckLabel: slowest ? slowest.label : '',
  };
}

export interface PassMetrics {
  passAtK: number; // At least 1 success in k tries: 1 - (1 - p)^k
  passPowK: number; // All k tries succeed: p^k
}

export function computePassMetrics(singleTryPct: number, k: number): PassMetrics {
  const p = Math.max(0, Math.min(1, singleTryPct / 100));
  return {
    passAtK: (1 - Math.pow(1 - p, k)) * 100,
    passPowK: Math.pow(p, k) * 100,
  };
}
