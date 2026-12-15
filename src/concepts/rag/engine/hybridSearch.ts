export interface HybridCorpusDoc {
  id: string;
  title: string;
  text: string;
  /** Pre-computed semantic similarity scores per preset query id (0..1) */
  vectorScores: Record<string, number>;
}

export interface HybridQueryPreset {
  id: string;
  query: string;
  typeLabel: string;
  note: string;
}

export interface RankedHybridItem {
  doc: HybridCorpusDoc;
  bm25Score: number;
  bm25Rank: number;
  vectorScore: number;
  vectorRank: number;
  rrfScore: number;
  finalRank: number;
  /** Positive means fused rank improved over vector-only rank */
  rankDeltaVsVector: number;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Lightweight BM25-inspired lexical scorer over our small corpus.
 * Rewards exact token hits (like error codes ERR_4092) and rare terms.
 */
function computeBm25Scores(
  query: string,
  docs: HybridCorpusDoc[]
): Map<string, number> {
  const qTokens = tokenize(query);
  const docTokens = docs.map((d) => ({
    id: d.id,
    tokens: tokenize(`${d.title} ${d.text}`),
  }));
  const avgLen =
    docTokens.reduce((sum, d) => sum + d.tokens.length, 0) /
    Math.max(1, docTokens.length);

  const N = docs.length;
  const k1 = 1.5;
  const b = 0.75;
  const scores = new Map<string, number>();

  for (const d of docTokens) {
    let score = 0;
    const freqMap = new Map<string, number>();
    for (const t of d.tokens) {
      freqMap.set(t, (freqMap.get(t) ?? 0) + 1);
    }

    for (const qt of qTokens) {
      const tf = freqMap.get(qt) ?? 0;
      if (tf === 0) continue;
      const df = docTokens.filter((other) => other.tokens.includes(qt)).length;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const norm = tf * (k1 + 1) / (tf + k1 * (1 - b + b * (d.tokens.length / avgLen)));
      score += idf * norm;
    }

    scores.set(d.id, Number(score.toFixed(3)));
  }

  return scores;
}

/**
 * Combines BM25 lexical ranking and dense vector ranking using weighted
 * Reciprocal Rank Fusion (RRF):
 *   RRF(d) = (1 - alpha) * 1/(k + rank_bm25) + alpha * 1/(k + rank_vec)
 * where alpha = 0 is pure lexical, 0.5 is balanced hybrid, 1.0 is pure vector.
 */
export function runHybridSearch(
  preset: HybridQueryPreset,
  docs: HybridCorpusDoc[],
  alpha: number,
  k = 60
): RankedHybridItem[] {
  const bm25Map = computeBm25Scores(preset.query, docs);

  const byBm25 = [...docs].sort(
    (a, b) => (bm25Map.get(b.id) ?? 0) - (bm25Map.get(a.id) ?? 0)
  );
  const byVector = [...docs].sort(
    (a, b) =>
      (b.vectorScores[preset.id] ?? 0) - (a.vectorScores[preset.id] ?? 0)
  );

  const bm25RankMap = new Map<string, number>();
  byBm25.forEach((d, idx) => bm25RankMap.set(d.id, idx + 1));

  const vecRankMap = new Map<string, number>();
  byVector.forEach((d, idx) => vecRankMap.set(d.id, idx + 1));

  const items = docs.map((doc) => {
    const bm25Score = bm25Map.get(doc.id) ?? 0;
    const bm25Rank = bm25RankMap.get(doc.id) ?? docs.length;
    const vectorScore = doc.vectorScores[preset.id] ?? 0;
    const vectorRank = vecRankMap.get(doc.id) ?? docs.length;

    const lexicalTerm = bm25Score > 0 ? (1 - alpha) * (1 / (k + bm25Rank)) : 0;
    const vectorTerm = alpha * (1 / (k + vectorRank));
    const rrfScore = lexicalTerm + vectorTerm;

    return {
      doc,
      bm25Score,
      bm25Rank,
      vectorScore,
      vectorRank,
      rrfScore,
      finalRank: 0,
      rankDeltaVsVector: 0,
    };
  });

  items.sort((a, b) => b.rrfScore - a.rrfScore);
  items.forEach((item, idx) => {
    item.finalRank = idx + 1;
    item.rankDeltaVsVector = item.vectorRank - item.finalRank;
  });

  return items;
}
