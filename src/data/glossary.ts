export interface GlossaryEntry {
  id: string;
  term: string;
  expansion?: string;
  definition: string;
  conceptId: string;
  conceptLabel: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'hnsw',
    term: 'HNSW',
    expansion: 'Hierarchical Navigable Small World',
    definition:
      'A multi-layer graph index used by vector databases to find approximate nearest neighbors in O(log N) time instead of scanning every vector.',
    conceptId: 'rag',
    conceptLabel: '01 RAG',
  },
  {
    id: 'rrf',
    term: 'RRF',
    expansion: 'Reciprocal Rank Fusion',
    definition:
      'Merges ranked results from BM25 keyword search and dense vector search using rank positions (1 / (k + rank)) rather than incompatible raw scores.',
    conceptId: 'rag',
    conceptLabel: '01 RAG',
  },
  {
    id: 'cross-encoder',
    term: 'Cross-Encoder Reranker',
    definition:
      'A second-stage model that reads [query, chunk] jointly with full self-attention to re-score the Top-50 candidates down to the sharpest Top-5.',
    conceptId: 'rag',
    conceptLabel: '01 RAG',
  },
  {
    id: 'rope',
    term: 'RoPE',
    expansion: 'Rotary Position Embeddings',
    definition:
      'Rotates Query and Key vector pairs by an angle proportional to token index so attention dot products naturally encode relative distance (m - n).',
    conceptId: 'attention',
    conceptLabel: '02 Attention',
  },
  {
    id: 'kv-cache',
    term: 'KV Cache',
    expansion: 'Key-Value Cache',
    definition:
      'Stores previously computed Key and Value tensors in GPU VRAM during decoding so each new token avoids recomputing past tokens, dropping decode from O(N²) to O(N).',
    conceptId: 'attention',
    conceptLabel: '02 Attention',
  },
  {
    id: 'gqa',
    term: 'GQA',
    expansion: 'Grouped-Query Attention',
    definition:
      'Shares 1 Key/Value head across 4–8 Query heads, shrinking KV Cache VRAM by 4–8× with almost zero accuracy loss.',
    conceptId: 'attention',
    conceptLabel: '02 Attention',
  },
  {
    id: 'react',
    term: 'ReAct Loop',
    expansion: 'Reason + Act',
    definition:
      'The core agent while-loop: the LLM alternates between reasoning (Thought), emitting a structured tool call (Action), and reading host results (Observation).',
    conceptId: 'agents',
    conceptLabel: '03 AI Agents',
  },
  {
    id: 'context-rot',
    term: 'Context Rot',
    definition:
      'Quality degradation that happens when noisy raw tool outputs fill 70%+ of an agent context window, causing the model to lose track of earlier constraints.',
    conceptId: 'agents',
    conceptLabel: '03 AI Agents',
  },
  {
    id: 'hitl',
    term: 'HITL',
    expansion: 'Human-in-the-Loop',
    definition:
      'A deterministic runtime gate that pauses an agent and asks for explicit human approval before executing destructive or external write actions.',
    conceptId: 'agents',
    conceptLabel: '03 AI Agents',
  },
  {
    id: 'bpe',
    term: 'BPE',
    expansion: 'Byte-Pair Encoding',
    definition:
      'Subword tokenization algorithm that iteratively merges frequent byte/character pairs into a 100k–256k vocabulary, balancing sequence length and zero unknown words.',
    conceptId: 'tokenization',
    conceptLabel: '04 Tokenization',
  },
  {
    id: 'logits',
    term: 'Logits',
    definition:
      'The raw, unnormalized numeric scores emitted by the LLM head for every token in the vocabulary right before Temperature scaling and Softmax.',
    conceptId: 'tokenization',
    conceptLabel: '04 Tokenization',
  },
  {
    id: 'constrained-decoding',
    term: 'Constrained Decoding',
    definition:
      'Applies a finite-state JSON grammar mask at every decode step, setting illegal tokens to logit = -∞ so structured outputs never violate your schema.',
    conceptId: 'tokenization',
    conceptLabel: '04 Tokenization',
  },
  {
    id: 'pass-pow-k',
    term: 'pass^k',
    definition:
      'The probability (p^k) that an AI feature succeeds on ALL k consecutive runs — measuring real production consistency rather than best-of-k demos.',
    conceptId: 'evals',
    conceptLabel: '05 Evals',
  },
  {
    id: 'ttft',
    term: 'TTFT',
    expansion: 'Time To First Token',
    definition:
      'How long the user waits before token #1 appears on screen — driven by retrieval, reranking, and LLM Prefill compute.',
    conceptId: 'streaming',
    conceptLabel: '06 Streaming UI',
  },
  {
    id: 'sse',
    term: 'SSE',
    expansion: 'Server-Sent Events',
    definition:
      'Unidirectional HTTP streaming protocol (text/event-stream) used to push LLM tokens incrementally to the browser via Fetch ReadableStream.',
    conceptId: 'streaming',
    conceptLabel: '06 Streaming UI',
  },
  {
    id: 'lora',
    term: 'LoRA',
    expansion: 'Low-Rank Adaptation',
    definition:
      'Freezes base LLM weights and trains tiny low-rank adapter matrices (A × B), cutting trainable parameters and fine-tuning VRAM by up to 99%.',
    conceptId: 'finetuning',
    conceptLabel: '07 Fine-Tuning',
  },
  {
    id: 'mcp',
    term: 'MCP',
    expansion: 'Model Context Protocol',
    definition:
      'Open JSON-RPC 2.0 standard connecting AI Hosts to external Tools, Resources, and Prompts — collapsing M × N custom connectors into M + N.',
    conceptId: 'mcp',
    conceptLabel: '08 MCP',
  },
  {
    id: 'quantization',
    term: 'Quantization (INT8 / Q4)',
    definition:
      'Maps 16-bit floating-point model weights onto 8-bit or 4-bit integer grids, cutting GPU VRAM by ~72% and accelerating memory-bound token decoding.',
    conceptId: 'inference',
    conceptLabel: '09 Inference & Edge',
  },
  {
    id: 'speculative-decoding',
    term: 'Speculative Decoding',
    definition:
      'A tiny draft model proposes 4–5 tokens and the big target model verifies them in 1 parallel forward pass — delivering 2–3× lossless speedup.',
    conceptId: 'inference',
    conceptLabel: '09 Inference & Edge',
  },
  {
    id: 'webgpu',
    term: 'Browser WebGPU AI',
    definition:
      'Runs small quantized LLMs (1B–3B) and embeddings directly on the user’s GPU inside the browser tab at $0 API cost and 100% local privacy.',
    conceptId: 'inference',
    conceptLabel: '09 Inference & Edge',
  },
];

export const GLOSSARY_MAP: Record<string, GlossaryEntry> = Object.fromEntries(
  GLOSSARY_ENTRIES.map((e) => [e.id, e])
);
