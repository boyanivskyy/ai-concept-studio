import type { SemanticDocPoint } from '../engine/vectors';
import type { HybridCorpusDoc, HybridQueryPreset } from '../engine/hybridSearch';

/* ---------- 01: Closed-Book vs RAG Scenarios ---------- */
export interface OpenBookScenario {
  id: string;
  label: string;
  question: string;
  closedBookAnswer: string;
  closedBookFlaw: string;
  retrievedSource: string;
  retrievedChunk: string;
  ragAnswer: string;
  similarityScore: number;
}

export const OPEN_BOOK_SCENARIOS: OpenBookScenario[] = [
  {
    id: 'parental-leave',
    label: 'Internal HR Policy',
    question: "What is Acme Corp's 2026 paid parental leave policy?",
    closedBookAnswer:
      'Acme Corp typically offers 12 weeks of paid parental leave for primary caregivers and 4 weeks for secondary caregivers, in line with standard tech industry benefits.',
    closedBookFlaw:
      'Hallucinated plausible boilerplate. The LLM has never seen Acme Corp’s private 2026 handbook.',
    retrievedSource: 'hr-handbook-2026.md · Chunk #14',
    retrievedChunk:
      'Effective Jan 1, 2026: All full-time Acme employees receive 18 weeks of 100% paid parental leave regardless of caregiver role, usable flexibly within 12 months of birth or adoption.',
    ragAnswer:
      'As of January 1, 2026, all full-time Acme employees receive 18 weeks of 100% paid parental leave regardless of caregiver role, which can be taken flexibly within 12 months of birth or adoption [1].',
    similarityScore: 0.91,
  },
  {
    id: 'deploy-incident',
    label: 'Live Incident Log',
    question: 'Why did production deploy #418 roll back yesterday?',
    closedBookAnswer:
      'Deploy #418 likely rolled back due to a failed health check or a database migration timeout during rollout. Check your CI/CD logs for details.',
    closedBookFlaw:
      'Generic guess. Model weights were frozen months ago and cannot know about yesterday’s deploy.',
    retrievedSource: 'postmortem-418.md · Chunk #03',
    retrievedChunk:
      'Deploy #418 triggered automatic rollback at 14:22 UTC after Redis connection pool exhaustion caused p99 auth latency to spike from 42ms to 3,800ms. Root cause: missing TTL on session keys.',
    ragAnswer:
      'Deploy #418 automatically rolled back at 14:22 UTC because a missing TTL on session keys exhausted the Redis connection pool, spiking p99 auth latency from 42ms to 3,800ms [1].',
    similarityScore: 0.94,
  },
  {
    id: 'hardware-spec',
    label: 'Exact Spec Sheet',
    question: 'What is the maximum torque spec for the V4 actuator bolt?',
    closedBookAnswer:
      'For a standard V4 industrial actuator, bolts should generally be torqued to between 25 and 35 Nm using a calibrated torque wrench.',
    closedBookFlaw:
      'Dangerous fabrication! Off by more than 2x — guessing exact engineering numbers causes real damage.',
    retrievedSource: 'v4-actuator-manual.pdf · Page 19',
    retrievedChunk:
      'WARNING: V4 Actuator housing bolts (M6 Titanium) must be tightened in a star pattern to exactly 14.5 Nm (±0.5 Nm). Exceeding 16 Nm shears the aluminum thread insert.',
    ragAnswer:
      'V4 Actuator housing bolts (M6 Titanium) must be tightened in a star pattern to exactly 14.5 Nm (±0.5 Nm). Do not exceed 16 Nm or the aluminum thread insert will shear [1].',
    similarityScore: 0.89,
  },
];

/* ---------- 02: End-to-End Pipeline Stepper ---------- */
export interface PipelineStep {
  id: string;
  track: 'indexing' | 'query';
  stepNum: string;
  label: string;
  shortDesc: string;
  detail: string;
  artifactTitle: string;
  artifactPreview: string;
}

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 'docs',
    track: 'indexing',
    stepNum: 'I-1',
    label: 'Raw Documents',
    shortDesc: 'PDFs, Wikis, Code, DB rows',
    detail:
      'Your private knowledge lives in messy formats (PDFs, Notion, Slack, Markdown). Before retrieval can happen, we extract clean text and preserve metadata like source URL, date, and access permissions.',
    artifactTitle: 'Extracted Document + Metadata',
    artifactPreview:
      'source: "payments-runbook.md"\nupdated_at: "2026-11-04"\nbody: "When Stripe webhooks return HTTP 429, pause worker..."',
  },
  {
    id: 'chunking',
    track: 'indexing',
    stepNum: 'I-2',
    label: 'Chunking',
    shortDesc: 'Split into focused passages',
    detail:
      'Long documents are sliced into focused ~200–500 token chunks with small overlaps so each vector represents one crisp idea rather than an average of 50 unrelated pages.',
    artifactTitle: '3 Chunks Produced (256 tokens, 40 overlap)',
    artifactPreview:
      'chunk_01: "Webhook retry policy uses exponential backoff..."\nchunk_02: "HTTP 429 rate-limit triggers 60s circuit breaker..."\nchunk_03: "Dead-letter queue alerts #oncall-payments..."',
  },
  {
    id: 'embed-docs',
    track: 'indexing',
    stepNum: 'I-3',
    label: 'Embedding Model',
    shortDesc: 'Text -> Dense float vectors',
    detail:
      'A neural encoder converts each text chunk into a dense numeric vector (e.g., 1,536 floats). Chunks with similar meaning land near each other in vector space.',
    artifactTitle: 'chunk_02 -> Float32[1536]',
    artifactPreview:
      '[ 0.0412, -0.1834, 0.2941, 0.0087, -0.4410, ..., 0.1192 ]\nnorm: 1.0000 (L2-normalized)',
  },
  {
    id: 'vector-db',
    track: 'indexing',
    stepNum: 'I-4',
    label: 'Vector Index',
    shortDesc: 'HNSW graph + BM25 index',
    detail:
      'Vectors and original text are stored in an index (e.g., pgvector, Qdrant, Pinecone) using fast graph structures (HNSW) alongside an inverted keyword index for hybrid search.',
    artifactTitle: 'Indexed Record #84,219',
    artifactPreview:
      'id: "pay_02" | hnsw_neighbors: [pay_01, pay_09, net_14]\nmetadata: { team: "payments", sensitivity: "internal" }',
  },
  {
    id: 'user-query',
    track: 'query',
    stepNum: 'Q-1',
    label: 'User Question',
    shortDesc: 'Live request at runtime',
    detail:
      'Now we switch to the online pipeline that runs on every user request. Optionally, the query is cleaned or rewritten using chat history so pronouns like "it" resolve clearly.',
    artifactTitle: 'Incoming Query',
    artifactPreview:
      '"How long does our webhook circuit breaker pause on a 429?"',
  },
  {
    id: 'embed-query',
    track: 'query',
    stepNum: 'Q-2',
    label: 'Query Embedding',
    shortDesc: 'Same model embeds query',
    detail:
      'CRITICAL RULE: You must use the exact same embedding model that indexed the documents. Otherwise the query vector lands in an incompatible coordinate space.',
    artifactTitle: 'query -> Float32[1536]',
    artifactPreview:
      '[ 0.0398, -0.1790, 0.3012, 0.0114, -0.4322, ..., 0.1205 ]',
  },
  {
    id: 'search',
    track: 'query',
    stepNum: 'Q-3',
    label: 'Retrieve & Rerank',
    shortDesc: 'Find Top-K closest chunks',
    detail:
      'The index finds the closest chunks via vector similarity + BM25 keyword match, optionally applies metadata filters (permissions/date), and reranks to pick the sharpest Top-K.',
    artifactTitle: 'Top-2 Retrieved Chunks',
    artifactPreview:
      '#1 pay_02 (score 0.93): "HTTP 429 rate-limit triggers 60s circuit breaker..."\n#2 pay_01 (score 0.81): "Webhook retry policy uses exponential backoff..."',
  },
  {
    id: 'augment-generate',
    track: 'query',
    stepNum: 'Q-4',
    label: 'Augment & Generate',
    shortDesc: 'Grounded LLM synthesis',
    detail:
      'Retrieved chunks are injected into the prompt with strict grounding instructions ("Answer only from context and cite [1]"). The LLM synthesizes a crisp, verifiable answer.',
    artifactTitle: 'Grounded Output',
    artifactPreview:
      '"When a webhook receives HTTP 429, the circuit breaker pauses processing for 60 seconds [1]."',
  },
];

/* ---------- 03: Chunking Sample Document ---------- */
export const CHUNKING_SAMPLE_DOC = `Authentication tokens issued by the Identity Gateway expire after 15 minutes to minimize exposure if intercepted. Refresh tokens are rotated on every use and stored exclusively in HttpOnly Secure cookies. If a refresh token is replayed after rotation, the gateway immediately revokes the entire session family and emits an AUTH_REPLAY_ALERT event. Service-to-service traffic inside the mesh uses short-lived mTLS certificates renewed every 4 hours by SPIRE. Developers debugging local environments can bypass mTLS only when ENV_MODE is set to local-dev, which is hard-blocked in staging and production builds.`;

export const CHUNKING_TARGET_FACT =
  'revokes the entire session family and emits an AUTH_REPLAY_ALERT event';

/* ---------- 04: 2D Semantic Space Points ---------- */
export const SEMANTIC_DOCS: SemanticDocPoint[] = [
  // Auth & Security (top-right quadrant)
  {
    id: 'D1',
    label: 'JWT Expiry & Rotation',
    cluster: 'Auth & Security',
    snippet: 'Access tokens expire in 15m; refresh tokens rotate on every request.',
    vec: { x: 0.82, y: 0.78 },
  },
  {
    id: 'D2',
    label: 'SSO SAML Setup',
    cluster: 'Auth & Security',
    snippet: 'Configure Okta SAML 2.0 assertion consumer URL for enterprise login.',
    vec: { x: 0.68, y: 0.88 },
  },
  {
    id: 'D3',
    label: 'mTLS Certificates',
    cluster: 'Auth & Security',
    snippet: 'Internal microservices authenticate via 4-hour SPIRE mTLS certs.',
    vec: { x: 0.92, y: 0.52 },
  },
  // Billing & Plans (top-left quadrant)
  {
    id: 'D4',
    label: 'Enterprise Seat Pricing',
    cluster: 'Billing & Plans',
    snippet: 'Enterprise tier starts at $49/seat with annual invoicing and SOC2.',
    vec: { x: -0.78, y: 0.72 },
  },
  {
    id: 'D5',
    label: 'Prorated Upgrades',
    cluster: 'Billing & Plans',
    snippet: 'Mid-cycle plan upgrades are prorated to the exact remaining day.',
    vec: { x: -0.62, y: 0.86 },
  },
  {
    id: 'D6',
    label: 'Stripe Webhook Retries',
    cluster: 'Billing & Plans',
    snippet: 'Failed invoice webhooks retry with exponential backoff over 72 hours.',
    vec: { x: -0.88, y: 0.44 },
  },
  // Database Ops (bottom-right quadrant)
  {
    id: 'D7',
    label: 'Postgres Pool Tuning',
    cluster: 'Database Ops',
    snippet: 'Set PgBouncer max_client_conn to 500 and default_pool_size to 25.',
    vec: { x: 0.76, y: -0.68 },
  },
  {
    id: 'D8',
    label: 'HNSW Index Build',
    cluster: 'Database Ops',
    snippet: 'Create pgvector HNSW index with m=16 and ef_construction=128.',
    vec: { x: 0.56, y: -0.84 },
  },
  {
    id: 'D9',
    label: 'Read Replica Lag',
    cluster: 'Database Ops',
    snippet: 'Alert fires when replication lag exceeds 250ms for 3 consecutive minutes.',
    vec: { x: 0.89, y: -0.38 },
  },
  // HR Policies (bottom-left quadrant)
  {
    id: 'D10',
    label: 'Parental Leave 2026',
    cluster: 'HR Policies',
    snippet: '18 weeks 100% paid leave for all full-time employees within 12 months.',
    vec: { x: -0.74, y: -0.72 },
  },
  {
    id: 'D11',
    label: 'Home Office Stipend',
    cluster: 'HR Policies',
    snippet: 'New hires receive $1,500 for ergonomic desk, chair, and monitor.',
    vec: { x: -0.88, y: -0.46 },
  },
  {
    id: 'D12',
    label: 'Annual Learning Budget',
    cluster: 'HR Policies',
    snippet: '$2,000 per year for books, conferences, and technical courses.',
    vec: { x: -0.52, y: -0.86 },
  },
];

export interface QueryVectorPreset {
  id: string;
  label: string;
  query: string;
  vec: { x: number; y: number };
}

export const QUERY_VECTOR_PRESETS: QueryVectorPreset[] = [
  {
    id: 'q-auth',
    label: 'Token Expiration',
    query: 'How long do login access tokens last before expiring?',
    vec: { x: 0.78, y: 0.82 },
  },
  {
    id: 'q-db',
    label: 'Postgres Scaling',
    query: 'How should we configure connection pooling for PostgreSQL?',
    vec: { x: 0.72, y: -0.74 },
  },
  {
    id: 'q-billing',
    label: 'Mid-Month Upgrade',
    query: 'Will we get charged full price if we upgrade seats mid-month?',
    vec: { x: -0.70, y: 0.80 },
  },
  {
    id: 'q-hr',
    label: 'Desk Equipment',
    query: 'Can I expense a standing desk and monitor as a new employee?',
    vec: { x: -0.84, y: -0.54 },
  },
];

/* ---------- 05: Hybrid Search Corpus ---------- */
export const HYBRID_QUERY_PRESETS: HybridQueryPreset[] = [
  {
    id: 'err-code',
    query: 'ERR_4092 timeout',
    typeLabel: 'Exact Error Code',
    note: 'Dense embeddings often blur rare alphanumeric error codes into generic "timeout" docs. BM25 nails the exact string ERR_4092.',
  },
  {
    id: 'semantic-login',
    query: 'why is signing in taking forever',
    typeLabel: 'Pure Semantic',
    note: 'Zero keyword overlap with "authentication" or "p99 latency". Vector search captures meaning where BM25 scores almost zero.',
  },
  {
    id: 'mixed-pool',
    query: 'PgBouncer connection pool exhaustion',
    typeLabel: 'Mixed Technical',
    note: 'Both exact tool name (PgBouncer) and conceptual meaning (exhaustion / saturation) matter — Hybrid RRF lifts the exact right runbook to #1.',
  },
];

export const HYBRID_CORPUS: HybridCorpusDoc[] = [
  {
    id: 'H1',
    title: 'Gateway Error Reference: ERR_4092',
    text: 'ERR_4092 indicates upstream TLS handshake timeout between Edge Proxy and Billing Service. Increase proxy_ssl_timeout to 12s.',
    vectorScores: { 'err-code': 0.71, 'semantic-login': 0.42, 'mixed-pool': 0.31 },
  },
  {
    id: 'H2',
    title: 'General HTTP Timeout Troubleshooting',
    text: 'When API requests time out, inspect network latency, downstream load balancers, and client retry budgets.',
    vectorScores: { 'err-code': 0.86, 'semantic-login': 0.58, 'mixed-pool': 0.49 },
  },
  {
    id: 'H3',
    title: 'Auth Latency & Session Bottlenecks',
    text: 'Slow user authentication and elevated p99 login latency are usually caused by synchronous LDAP lookups or cold Redis caches.',
    vectorScores: { 'err-code': 0.44, 'semantic-login': 0.93, 'mixed-pool': 0.52 },
  },
  {
    id: 'H4',
    title: 'PgBouncer Pool Saturation Runbook',
    text: 'PgBouncer connection pool exhaustion occurs when idle-in-transaction queries hold slots. Tune default_pool_size and query_wait_timeout.',
    vectorScores: { 'err-code': 0.53, 'semantic-login': 0.35, 'mixed-pool': 0.88 },
  },
  {
    id: 'H5',
    title: 'Database Connection Architecture Overview',
    text: 'Applications should reuse pooled database connections rather than opening a fresh TCP socket per HTTP request.',
    vectorScores: { 'err-code': 0.39, 'semantic-login': 0.28, 'mixed-pool': 0.91 },
  },
];

/* ---------- 06: Reranker Candidates ---------- */
export interface RerankCandidate {
  id: string;
  source: string;
  text: string;
  biEncoderScore: number;
  crossEncoderScore: number;
  tokens: number;
  why: string;
}

export const RERANK_QUERY =
  'Can EU customers opt out of model training on the Pro plan?';

export const RERANK_CANDIDATES: RerankCandidate[] = [
  {
    id: 'C1',
    source: 'pricing-faq.md',
    text: 'The Pro plan includes 500GB of storage, priority email support, and unlimited seats for teams in the US and EU.',
    biEncoderScore: 0.86,
    crossEncoderScore: 0.21,
    tokens: 28,
    why: 'High surface overlap ("Pro plan", "EU") tricked the bi-encoder, but it says nothing about model training.',
  },
  {
    id: 'C2',
    source: 'ai-privacy-policy.md',
    text: 'Zero-Data-Retention and training opt-out are enabled by default for Enterprise, and available as a toggle in Workspace Settings for Pro plan customers in the EU and UK.',
    biEncoderScore: 0.81,
    crossEncoderScore: 0.97,
    tokens: 39,
    why: 'Directly answers the exact question with full nuance. Cross-encoder sees the direct logical match.',
  },
  {
    id: 'C3',
    source: 'model-training-blog.md',
    text: 'We train our foundation models on licensed public datasets and synthetic benchmarks to improve reasoning quality.',
    biEncoderScore: 0.84,
    crossEncoderScore: 0.34,
    tokens: 24,
    why: 'Matches "model training" semantically, but does not address customer opt-out or the Pro plan.',
  },
  {
    id: 'C4',
    source: 'gdpr-addendum.md',
    text: 'Under GDPR Article 21, EU Workspace Admins on any paid tier (Pro or Enterprise) may disable telemetry and AI training pipelines at any time with immediate effect.',
    biEncoderScore: 0.78,
    crossEncoderScore: 0.93,
    tokens: 36,
    why: 'Strong legal confirmation of the EU Pro opt-out right. Promoted from #4 to #2 by the cross-encoder.',
  },
  {
    id: 'C5',
    source: 'free-tier-terms.md',
    text: 'Free tier workspaces may have anonymized prompts reviewed to prevent abuse and improve safety classifiers.',
    biEncoderScore: 0.79,
    crossEncoderScore: 0.18,
    tokens: 22,
    why: 'Wrong plan (Free tier, not Pro). Demoted to the bottom so it cannot confuse the LLM.',
  },
];

/* ---------- 07: RAG Triad Failure Modes ---------- */
export interface TriadScenario {
  id: string;
  label: string;
  status: 'healthy' | 'failure';
  scores: {
    contextRelevance: number;
    faithfulness: number;
    answerRelevance: number;
  };
  failingLeg: string;
  query: string;
  retrieved: string;
  generated: string;
  diagnosis: string;
  fix: string;
}

export const TRIAD_SCENARIOS: TriadScenario[] = [
  {
    id: 'healthy',
    label: 'Healthy Grounded Run',
    status: 'healthy',
    scores: { contextRelevance: 0.95, faithfulness: 0.98, answerRelevance: 0.96 },
    failingLeg: 'None — all three pillars aligned',
    query: 'What is the refund window for annual plans?',
    retrieved: 'Annual subscriptions are eligible for a full refund within 14 days of purchase.',
    generated: 'Annual subscriptions can be refunded in full within 14 days of purchase [1].',
    diagnosis: 'Retrieval fetched the exact policy, the LLM stayed strictly faithful to it, and the user got a direct answer.',
    fix: 'Keep monitoring with automated regression evals on real production queries.',
  },
  {
    id: 'retrieval-miss',
    label: 'Retrieval Miss',
    status: 'failure',
    scores: { contextRelevance: 0.22, faithfulness: 0.91, answerRelevance: 0.19 },
    failingLeg: 'Context Relevance (Query <-> Context)',
    query: 'How do I fix ERR_4092 on the billing proxy?',
    retrieved: 'General billing FAQ: Invoices are emailed on the 1st of every month.',
    generated: 'The provided documentation does not mention ERR_4092 or billing proxy errors.',
    diagnosis: 'The LLM behaved faithfully (it refused to hallucinate!), but the retriever returned the wrong chunk because pure vector search missed the exact error code.',
    fix: 'Add Hybrid Search (BM25 + Vectors), improve chunking, or add query rewriting.',
  },
  {
    id: 'hallucination',
    label: 'Unfaithful Extrapolation',
    status: 'failure',
    scores: { contextRelevance: 0.92, faithfulness: 0.24, answerRelevance: 0.78 },
    failingLeg: 'Faithfulness (Context <-> Answer)',
    query: 'Does the Pro plan include HIPAA BAA signing?',
    retrieved: 'Pro plan includes SOC2 Type II report access and SSO. HIPAA BAA is available on Enterprise only.',
    generated: 'Yes, the Pro plan includes SOC2 compliance and you can request a HIPAA BAA through support.',
    diagnosis: 'Retrieval succeeded! The LLM ignored the negative constraint ("Enterprise only") and hallucinated a helpful-sounding "Yes".',
    fix: 'Tighten system prompt grounding, require inline quote citations, lower temperature to 0, or add an NLI faithfulness check.',
  },
  {
    id: 'missed-intent',
    label: 'Off-Target Answer',
    status: 'failure',
    scores: { contextRelevance: 0.74, faithfulness: 0.94, answerRelevance: 0.31 },
    failingLeg: 'Answer Relevance (Query <-> Answer)',
    query: 'Give me the exact CLI command to rotate API keys.',
    retrieved: 'API keys should be rotated every 90 days for security compliance. Keys are managed in the security portal.',
    generated: 'You should rotate your API keys every 90 days using the security portal for compliance.',
    diagnosis: 'The answer is faithful to the retrieved chunk, but never actually answered what the user asked (the CLI command).',
    fix: 'Index CLI docs separately, use query decomposition, or instruct the model to explicitly state when the exact requested artifact is missing.',
  },
];
