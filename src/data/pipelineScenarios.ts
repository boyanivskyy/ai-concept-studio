export interface PipelineStageData {
  id: string;
  stepNum: string;
  conceptId: string;
  conceptLabel: string;
  stageTitle: string;
  latencyMs: number;
  accent: 'blue' | 'green' | 'amber' | 'red';
  metricLabel: string;
  metricValue: string;
  summary: string;
  payloadTitle: string;
  payload: string;
}

export interface PipelineScenario {
  id: string;
  label: string;
  userPrompt: string;
  finalCardTitle: string;
  finalCardBadge: string;
  finalCardBody: string;
  stages: PipelineStageData[];
}

export const PIPELINE_SCENARIOS: PipelineScenario[] = [
  {
    id: 'incident-triage',
    label: 'Production Outage Triage',
    userPrompt: 'Why did payments-api 5xx errors spike after v2.41.0?',
    finalCardTitle: 'payments-api · v2.41.0 Alert',
    finalCardBadge: 'ROLLBACK READY',
    finalCardBody:
      'Webhook retry worker omitted Idempotency-Key header in v2.41.0 (14.8% 5xx). Recommend rollback to v2.40.9 [runbook#4].',
    stages: [
      {
        id: 'tok',
        stepNum: '01',
        conceptId: 'tokenization',
        conceptLabel: '04 Tokenization',
        stageTitle: 'BPE Tokenize Prompt',
        latencyMs: 6,
        accent: 'blue',
        metricLabel: 'Prompt Tokens',
        metricValue: '14 tokens',
        summary:
          'Raw text is sliced into integer BPE subwords before entering the Transformer. Notice version numbers split into digit chunks.',
        payloadTitle: 'BPE Token Slices',
        payload:
          '["Why", "·did", "·payments", "-", "api", "·5", "xx", "·errors", "·spike", "·after", "·v", "2", ".41", ".0?"]',
      },
      {
        id: 'rag',
        stepNum: '02',
        conceptId: 'rag',
        conceptLabel: '01 RAG',
        stageTitle: 'Hybrid Search + Rerank',
        latencyMs: 185,
        accent: 'blue',
        metricLabel: 'Top-2 Chunks',
        metricValue: 'RRF + Rerank 0.96',
        summary:
          'BM25 matches exact string "payments-api" while dense vectors capture "5xx spike"; Cross-Encoder promotes the Stripe webhook runbook to #1.',
        payloadTitle: 'Retrieved Grounding Context',
        payload:
          '[1] payments-runbook.md (score 0.96): "HTTP 5xx spikes on Stripe webhooks usually indicate missing Idempotency-Key headers."\n[2] deploy-checklist.md (score 0.84): "Rollback via v2.40.9 tag if 5xx > 2%."',
      },
      {
        id: 'attn',
        stepNum: '03',
        conceptId: 'attention',
        conceptLabel: '02 Attention',
        stageTitle: 'Self-Attention & KV Cache',
        latencyMs: 220,
        accent: 'red',
        metricLabel: 'KV Cache Hit',
        metricValue: '78% prefix cached',
        summary:
          'Multi-head attention connects query tokens ("5xx", "v2.41.0") directly to retrieved runbook clauses while reusing the cached system-prompt KV prefix.',
        payloadTitle: 'Strongest Attention Weights',
        payload:
          '"spike"  ──(0.41)──> "HTTP 5xx spikes"\n"v2.41"  ──(0.36)──> "Idempotency-Key"\n"payments" ─(0.23)─> "Stripe webhooks"',
      },
      {
        id: 'agent',
        stepNum: '04',
        conceptId: 'agents',
        conceptLabel: '03 AI Agents',
        stageTitle: 'Tool Call + Host Observation',
        latencyMs: 310,
        accent: 'amber',
        metricLabel: 'ReAct Turn 1',
        metricValue: 'get_deploy_diff()',
        summary:
          'The LLM emits a structured JSON tool call; your host runtime verifies read-only permissions, runs the tool, and returns the real git diff.',
        payloadTitle: 'Host-Executed Tool Observation',
        payload:
          'CALL: get_deploy_diff({ service: "payments-api", tag: "v2.41.0" })\nOBS:  { errorRate5xx: 14.8, diff: "- headers[\'Idempotency-Key\'] = req.id" }',
      },
      {
        id: 'stream',
        stepNum: '05',
        conceptId: 'streaming',
        conceptLabel: '06 Streaming UI',
        stageTitle: 'Constrained SSE -> React Card',
        latencyMs: 420,
        accent: 'green',
        metricLabel: 'TTFT / Stream',
        metricValue: '510ms TTFT · 62 tok/s',
        summary:
          'Constrained JSON decoding masks illegal tokens with -∞ while SSE + a Partial JSON Parser hydrate a clickable Rollback Card in the browser.',
        payloadTitle: 'Streamed Typed UI Payload',
        payload:
          '{ "component": "DeploymentAlertCard", "props": { "service": "payments-api", "errorRatePct": 14.8, "rollbackTarget": "v2.40.9" } }',
      },
      {
        id: 'evals',
        stepNum: '06',
        conceptId: 'evals',
        conceptLabel: '05 Evals',
        stageTitle: 'Trace & Faithfulness Eval',
        latencyMs: 18,
        accent: 'green',
        metricLabel: 'Eval Verdict',
        metricValue: '3/3 CHECKS PASS',
        summary:
          'Span waterfall logs exact cost ($0.004) and latency (1.16s). Deterministic schema check + binary Faithfulness judge confirm zero hallucinations.',
        payloadTitle: 'Observability & Eval Receipt',
        payload:
          '✓ JSON Schema Valid (0.2ms)   ✓ Citation [1] Present\n✓ Faithfulness Rubric: PASS   ✓ HITL Gate Armed for Rollback',
      },
    ],
  },
  {
    id: 'enterprise-refund',
    label: 'Enterprise Policy Q&A',
    userPrompt: 'Can an Enterprise customer get a mid-cycle seat refund?',
    finalCardTitle: 'Enterprise Billing Policy',
    finalCardBadge: 'GROUNDED [1]',
    finalCardBody:
      'Seat reductions apply at the next annual renewal; unused seats are credited rather than refunded to card [billing-policy.md].',
    stages: [
      {
        id: 'tok',
        stepNum: '01',
        conceptId: 'tokenization',
        conceptLabel: '04 Tokenization',
        stageTitle: 'BPE Tokenize Prompt',
        latencyMs: 5,
        accent: 'blue',
        metricLabel: 'Prompt Tokens',
        metricValue: '12 tokens',
        summary:
          'Plain English compresses efficiently (~4.5 chars/token), keeping input Prefill fast and inexpensive.',
        payloadTitle: 'BPE Token Slices',
        payload:
          '["Can", "·an", "·Enterprise", "·customer", "·get", "·a", "·mid", "-", "cycle", "·seat", "·refund", "?"]',
      },
      {
        id: 'rag',
        stepNum: '02',
        conceptId: 'rag',
        conceptLabel: '01 RAG',
        stageTitle: 'Permissioned Hybrid RAG',
        latencyMs: 165,
        accent: 'blue',
        metricLabel: 'ACL Filter',
        metricValue: 'tenant=enterprise',
        summary:
          'Metadata filter scopes search to Enterprise docs only; Hybrid RRF + Reranker surfaces the exact annual seat-credit clause.',
        payloadTitle: 'Retrieved Grounding Context',
        payload:
          '[1] billing-policy.md (score 0.94): "Enterprise seat reductions take effect at next annual renewal. Unused seats receive invoice credit, not card refunds."',
      },
      {
        id: 'attn',
        stepNum: '03',
        conceptId: 'attention',
        conceptLabel: '02 Attention',
        stageTitle: 'Causal Self-Attention',
        latencyMs: 190,
        accent: 'red',
        metricLabel: 'Attention Focus',
        metricValue: '0.68 on [1] clause',
        summary:
          'Query tokens attend sharply to "invoice credit, not card refunds", overriding the model’s generic pre-training prior about consumer refunds.',
        payloadTitle: 'Strongest Attention Weights',
        payload:
          '"mid-cycle" ──(0.44)──> "next annual renewal"\n"refund"    ──(0.39)──> "credit, not card refunds"',
      },
      {
        id: 'agent',
        stepNum: '04',
        conceptId: 'agents',
        conceptLabel: '03 AI Agents',
        stageTitle: 'Routing Decision (No Tool Needed)',
        latencyMs: 45,
        accent: 'amber',
        metricLabel: 'Autonomy Level',
        metricValue: 'Direct Answer (0 tools)',
        summary:
          'Good agents know when NOT to loop! Retrieved policy is already complete, so the model skips extra tool calls and saves latency.',
        payloadTitle: 'Agent Control Decision',
        payload:
          'tool_calls: []  // Evidence complete in chunk [1] -> exit while-loop immediately',
      },
      {
        id: 'stream',
        stepNum: '05',
        conceptId: 'streaming',
        conceptLabel: '06 Streaming UI',
        stageTitle: 'SSE Stream + Citation Chips',
        latencyMs: 280,
        accent: 'green',
        metricLabel: 'TTFT / Stream',
        metricValue: '405ms TTFT · 74 tok/s',
        summary:
          'Answer streams directly to the browser with inline clickable citation badges linked to billing-policy.md.',
        payloadTitle: 'Streamed UI Output',
        payload:
          'Seat reductions take effect at next annual renewal; unused seats are credited rather than refunded to card [1].',
      },
      {
        id: 'evals',
        stepNum: '06',
        conceptId: 'evals',
        conceptLabel: '05 Evals',
        stageTitle: 'Binary Faithfulness Gate',
        latencyMs: 15,
        accent: 'green',
        metricLabel: 'Eval Verdict',
        metricValue: 'FAITHFUL (1.00)',
        summary:
          'Binary judge verifies every claim against chunk [1] — avoiding the politeness trap that lets fabricated refund promises slip through.',
        payloadTitle: 'Observability & Eval Receipt',
        payload:
          '✓ Latency 0.70s (< 2.0s SLA)  ✓ Citation [1] Verified\n✓ Binary Faithfulness: PASS   ✓ Zero Hallucinated Claims',
      },
    ],
  },
];

export interface LearningTrack {
  id: string;
  title: string;
  duration: string;
  audience: string;
  conceptIds: string[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'frontend-to-ai',
    title: 'Frontend → AI Engineer',
    duration: '~70 min · 6 topics',
    audience: 'Best starting path if you build React/TypeScript apps and want to ship production AI features.',
    conceptIds: ['tokenization', 'rag', 'streaming', 'evals', 'agents', 'mcp'],
  },
  {
    id: 'under-the-hood',
    title: 'How LLMs & Hardware Work',
    duration: '~48 min · 4 topics',
    audience: 'Understand tokens, self-attention, KV caching, LoRA adapters, quantization, and WebGPU.',
    conceptIds: ['tokenization', 'attention', 'finetuning', 'inference'],
  },
  {
    id: 'full-atlas',
    title: 'Complete AI Engineering Atlas',
    duration: '~109 min · All 9 topics',
    audience: 'Every concept from first principles to production guardrails, MCP, and edge inference.',
    conceptIds: [
      'rag',
      'attention',
      'agents',
      'tokenization',
      'evals',
      'streaming',
      'finetuning',
      'mcp',
      'inference',
    ],
  },
];
