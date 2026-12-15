export interface BpeToken {
  id: number;
  text: string;
  display: string;
  bytes: number;
  kind: 'word' | 'subword' | 'number' | 'punct' | 'byte';
}

export interface TokenizationResult {
  tokens: BpeToken[];
  charCount: number;
  byteCount: number;
  charsPerToken: number;
}

const KNOWN_QUIRKY_SPLITS: Record<string, string[]> = {
  strawberry: ['str', 'aw', 'berry'],
  blueberry: ['blue', 'berry'],
  tokenization: ['token', 'ization'],
  unbelievable: ['un', 'believ', 'able'],
  microservices: ['micro', 'services'],
  typescript: ['type', 'script'],
  javascript: ['java', 'script'],
  asynchronous: ['as', 'ynchron', 'ous'],
  hallucination: ['hall', 'uc', 'ination'],
  chatgpt: ['Chat', 'G', 'PT'],
  antigravity: ['anti', 'gravity'],
  transformer: ['transform', 'er'],
  embeddings: ['embed', 'dings'],
  internationalization: ['intern', 'ational', 'ization'],
};

const COMMON_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for',
  'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his',
  'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
  'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
  'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
  'time', 'no', 'just', 'him', 'know', 'take', 'into', 'year', 'your', 'good',
  'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look',
  'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use',
  'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want',
  'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was',
  'were', 'has', 'had', 'many', 'letters', 'word', 'const', 'return', 'function',
  'async', 'await', 'true', 'false', 'null', 'import', 'export', 'type', 'json',
  'user', 'data', 'price', 'total', 'order', 'status', 'error', 'model', 'token',
  'tokens', 'prompt', 'hello', 'world',
]);

const SUFFIXES = ['ization', 'ational', 'ment', 'ness', 'able', 'ible', 'tion', 'sion', 'ing', 'ers', 'est', 'ed', 'ly', 'er', 'es', 's'];

function hashToVocabId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 99000) + 256;
}

function utf8ByteLength(str: string): number {
  return new TextEncoder().encode(str).length;
}

function formatDisplay(raw: string): string {
  return raw.replace(/ /g, '·').replace(/\n/g, '↵').replace(/\t/g, '→');
}

function splitWordSubwords(word: string, leadingSpace: string): BpeToken[] {
  const lower = word.toLowerCase();
  const quirky = KNOWN_QUIRKY_SPLITS[lower];
  if (quirky) {
    return quirky.map((part, idx) => {
      const piece = idx === 0 ? leadingSpace + part : part;
      return {
        id: hashToVocabId(piece),
        text: piece,
        display: formatDisplay(piece),
        bytes: utf8ByteLength(piece),
        kind: 'subword',
      };
    });
  }

  if (COMMON_WORDS.has(lower) || word.length <= 4) {
    const piece = leadingSpace + word;
    return [
      {
        id: hashToVocabId(piece),
        text: piece,
        display: formatDisplay(piece),
        bytes: utf8ByteLength(piece),
        kind: 'word',
      },
    ];
  }

  // Try splitting off a common suffix
  for (const suffix of SUFFIXES) {
    if (lower.endsWith(suffix) && word.length > suffix.length + 2) {
      const stem = leadingSpace + word.slice(0, word.length - suffix.length);
      const tail = word.slice(word.length - suffix.length);
      return [
        {
          id: hashToVocabId(stem),
          text: stem,
          display: formatDisplay(stem),
          bytes: utf8ByteLength(stem),
          kind: 'subword',
        },
        {
          id: hashToVocabId(tail),
          text: tail,
          display: formatDisplay(tail),
          bytes: utf8ByteLength(tail),
          kind: 'subword',
        },
      ];
    }
  }

  // Fallback: split unknown long words into 3-4 char BPE chunks
  const parts: BpeToken[] = [];
  let cursor = 0;
  while (cursor < word.length) {
    const step = word.length - cursor <= 5 ? word.length - cursor : 3;
    const slice = word.slice(cursor, cursor + step);
    const piece = cursor === 0 ? leadingSpace + slice : slice;
    parts.push({
      id: hashToVocabId(piece),
      text: piece,
      display: formatDisplay(piece),
      bytes: utf8ByteLength(piece),
      kind: 'subword',
    });
    cursor += step;
  }
  return parts;
}

/**
 * Deterministic educational BPE tokenizer simulator.
 * Demonstrates leading-space merging, 3-digit number chunking, subword splits,
 * and UTF-8 byte expansion for non-Latin scripts and emojis.
 */
export function tokenizeBpe(text: string): TokenizationResult {
  if (!text) {
    return { tokens: [], charCount: 0, byteCount: 0, charsPerToken: 0 };
  }

  const tokens: BpeToken[] = [];
  // Match optional leading space + ASCII word, or digits, or whitespace, or punctuation/non-ASCII
  const regex = /( ?[A-Za-z]+|[0-9]+|\n|\s+|[^\sA-Za-z0-9])/g;
  const matches = text.match(regex) ?? [];

  for (const seg of matches) {
    if (/^ ?[A-Za-z]+$/.test(seg)) {
      const hasSpace = seg.startsWith(' ');
      const word = hasSpace ? seg.slice(1) : seg;
      tokens.push(...splitWordSubwords(word, hasSpace ? ' ' : ''));
    } else if (/^[0-9]+$/.test(seg)) {
      // GPT-style tokenizers chunk numbers in groups of up to 3 digits
      for (let i = 0; i < seg.length; i += 3) {
        const piece = seg.slice(i, i + 3);
        tokens.push({
          id: hashToVocabId(`num:${piece}`),
          text: piece,
          display: piece,
          bytes: piece.length,
          kind: 'number',
        });
      }
    } else {
      const bytes = utf8ByteLength(seg);
      if (bytes <= 1) {
        tokens.push({
          id: hashToVocabId(seg),
          text: seg,
          display: formatDisplay(seg),
          bytes,
          kind: 'punct',
        });
      } else {
        // Non-ASCII (e.g. Cyrillic, CJK, Emojis) often expand into 2-4 byte-level tokens
        const byteCount = Math.min(bytes, 4);
        const rawBytes = Array.from(new TextEncoder().encode(seg));
        if (bytes === 2) {
          // 2-byte UTF-8 (e.g., Cyrillic): show as 1-2 sub-tokens depending on char
          tokens.push({
            id: hashToVocabId(seg),
            text: seg,
            display: seg,
            bytes,
            kind: 'byte',
          });
        } else {
          // 3-4 byte UTF-8 (CJK / Emoji): split into visible UTF-8 byte tokens
          for (let b = 0; b < byteCount; b += 1) {
            const hex = `0x${rawBytes[b].toString(16).toUpperCase().padStart(2, '0')}`;
            tokens.push({
              id: rawBytes[b],
              text: b === 0 ? seg : '',
              display: b === 0 ? `${seg} [${hex}]` : `[${hex}]`,
              bytes: 1,
              kind: 'byte',
            });
          }
        }
      }
    }
  }

  const byteCount = utf8ByteLength(text);
  const charsPerToken =
    tokens.length > 0 ? Number((text.length / tokens.length).toFixed(2)) : 0;

  return {
    tokens,
    charCount: text.length,
    byteCount,
    charsPerToken,
  };
}

export interface LogitCandidate {
  token: string;
  logit: number;
  note: string;
}

export interface DecodedTokenRow {
  token: string;
  logit: number;
  rawProb: number;
  finalProb: number;
  cumulativeProb: number;
  status: 'kept' | 'cut-topk' | 'cut-topp';
  note: string;
}

export interface DecodingResult {
  rows: DecodedTokenRow[];
  keptCount: number;
  entropyBits: number;
  effectiveVocab: number;
}

export function computeDecodingDistribution(
  candidates: LogitCandidate[],
  temperature: number,
  topK: number,
  topP: number
): DecodingResult {
  const sorted = [...candidates].sort((a, b) => b.logit - a.logit);

  // Greedy decoding when temperature === 0
  if (temperature <= 0.001) {
    const rows: DecodedTokenRow[] = sorted.map((c, idx) => ({
      token: c.token,
      logit: c.logit,
      rawProb: idx === 0 ? 1 : 0,
      finalProb: idx === 0 ? 1 : 0,
      cumulativeProb: 1,
      status: idx === 0 ? 'kept' : 'cut-topk',
      note: c.note,
    }));
    return { rows, keptCount: 1, entropyBits: 0, effectiveVocab: 1 };
  }

  // Scaled softmax: exp(logit / T)
  const scaled = sorted.map((c) => c.logit / temperature);
  const maxScaled = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxScaled));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const rawProbs = exps.map((e) => e / sumExp);

  // Apply Top-K then Top-P (nucleus) filtering
  let cumulative = 0;
  let nucleusClosed = false;
  const statuses: Array<'kept' | 'cut-topk' | 'cut-topp'> = [];

  for (let i = 0; i < sorted.length; i += 1) {
    if (i >= topK) {
      statuses.push('cut-topk');
      continue;
    }
    if (i === 0) {
      statuses.push('kept');
      cumulative += rawProbs[i];
      if (cumulative >= topP) nucleusClosed = true;
    } else if (!nucleusClosed) {
      statuses.push('kept');
      cumulative += rawProbs[i];
      if (cumulative >= topP) nucleusClosed = true;
    } else {
      statuses.push('cut-topp');
    }
  }

  const keptSum = rawProbs.reduce(
    (sum, p, i) => (statuses[i] === 'kept' ? sum + p : sum),
    0
  );

  let runningCum = 0;
  let entropy = 0;
  const rows: DecodedTokenRow[] = sorted.map((c, i) => {
    const finalProb = statuses[i] === 'kept' && keptSum > 0 ? rawProbs[i] / keptSum : 0;
    runningCum += rawProbs[i];
    if (finalProb > 1e-9) {
      entropy -= finalProb * Math.log2(finalProb);
    }
    return {
      token: c.token,
      logit: c.logit,
      rawProb: rawProbs[i],
      finalProb,
      cumulativeProb: runningCum,
      status: statuses[i],
      note: c.note,
    };
  });

  const keptCount = statuses.filter((s) => s === 'kept').length;
  return {
    rows,
    keptCount,
    entropyBits: entropy,
    effectiveVocab: Math.pow(2, entropy),
  };
}

export interface PricingTier {
  id: string;
  label: string;
  inputPer1M: number;
  cachedInputPer1M: number;
  outputPer1M: number;
}

export interface CostEstimate {
  inputCostMonthly: number;
  outputCostMonthly: number;
  totalMonthly: number;
  savingsFromCacheMonthly: number;
  outputSharePct: number;
}

export function computeTokenCost(
  inputTokens: number,
  outputTokens: number,
  cacheHitPct: number,
  requestsPerDay: number,
  tier: PricingTier
): CostEstimate {
  const monthlyReqs = requestsPerDay * 30;
  const cacheFrac = Math.max(0, Math.min(1, cacheHitPct / 100));
  const cachedIn = inputTokens * cacheFrac;
  const freshIn = inputTokens * (1 - cacheFrac);

  const inputCostMonthly =
    ((freshIn * tier.inputPer1M + cachedIn * tier.cachedInputPer1M) / 1_000_000) *
    monthlyReqs;
  const uncachedInputCost =
    ((inputTokens * tier.inputPer1M) / 1_000_000) * monthlyReqs;
  const outputCostMonthly =
    ((outputTokens * tier.outputPer1M) / 1_000_000) * monthlyReqs;

  const totalMonthly = inputCostMonthly + outputCostMonthly;
  const savingsFromCacheMonthly = Math.max(0, uncachedInputCost - inputCostMonthly);
  const outputSharePct =
    totalMonthly > 0 ? Math.round((outputCostMonthly / totalMonthly) * 100) : 0;

  return {
    inputCostMonthly,
    outputCostMonthly,
    totalMonthly,
    savingsFromCacheMonthly,
    outputSharePct,
  };
}
