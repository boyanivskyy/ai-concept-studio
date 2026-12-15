export type ChunkStrategy = 'fixed' | 'sentence';

export interface TextChunk {
  id: number;
  start: number;
  end: number;
  text: string;
  overlapWithPrev: number;
  approxTokens: number;
}

export interface ChunkRunStats {
  chunks: TextChunk[];
  avgTokens: number;
  brokenSentences: number;
  factIntact: boolean;
}

/**
 * Splits a document using either fixed-character windows or sentence-aware packing.
 * Both modes support configurable overlap so users can see how overlap protects boundary context.
 */
export function chunkDocument(
  source: string,
  chunkSize: number,
  overlap: number,
  strategy: ChunkStrategy,
  targetFact: string
): ChunkRunStats {
  const safeSize = Math.max(60, chunkSize);
  const safeOverlap = Math.min(Math.max(0, overlap), Math.floor(safeSize * 0.6));
  const chunks: TextChunk[] = [];

  if (strategy === 'fixed') {
    const step = Math.max(20, safeSize - safeOverlap);
    let cursor = 0;
    let id = 1;

    while (cursor < source.length) {
      const end = Math.min(source.length, cursor + safeSize);
      const text = source.slice(cursor, end);
      chunks.push({
        id,
        start: cursor,
        end,
        text,
        overlapWithPrev: cursor === 0 ? 0 : Math.min(safeOverlap, end - cursor),
        approxTokens: Math.max(1, Math.round(text.trim().split(/\s+/).length * 1.3)),
      });
      if (end >= source.length) break;
      cursor += step;
      id += 1;
    }
  } else {
    // Sentence-aware packing: accumulate whole sentences up to safeSize,
    // then carry trailing overlap characters from the previous chunk when overlap > 0.
    const sentences = source.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) ?? [source];
    const spans: Array<{ start: number; end: number; text: string }> = [];
    let offset = 0;
    for (const s of sentences) {
      spans.push({ start: offset, end: offset + s.length, text: s });
      offset += s.length;
    }

    let i = 0;
    let id = 1;
    while (i < spans.length) {
      const firstStart = spans[i].start;
      let start = firstStart;
      let overlapChars = 0;

      if (chunks.length > 0 && safeOverlap > 0) {
        const prev = chunks[chunks.length - 1];
        start = Math.max(prev.start, prev.end - safeOverlap);
        // Snap overlap start forward to a word boundary for readability
        const nextSpace = source.indexOf(' ', start);
        if (nextSpace !== -1 && nextSpace < prev.end) {
          start = nextSpace + 1;
        }
        overlapChars = Math.max(0, prev.end - start);
      }

      let end = spans[i].end;
      i += 1;
      while (i < spans.length && spans[i].end - start <= safeSize) {
        end = spans[i].end;
        i += 1;
      }

      const text = source.slice(start, end);
      chunks.push({
        id,
        start,
        end,
        text,
        overlapWithPrev: overlapChars,
        approxTokens: Math.max(1, Math.round(text.trim().split(/\s+/).length * 1.3)),
      });
      id += 1;
    }
  }

  // Count how many chunk boundaries cut mid-word or mid-sentence
  let brokenSentences = 0;
  for (let idx = 0; idx < chunks.length - 1; idx += 1) {
    const trimmed = chunks[idx].text.trimEnd();
    if (trimmed.length > 0 && !/[.!?]$/.test(trimmed)) {
      brokenSentences += 1;
    }
  }

  const avgTokens =
    chunks.length === 0
      ? 0
      : Math.round(
          chunks.reduce((sum, c) => sum + c.approxTokens, 0) / chunks.length
        );

  const normalizedFact = targetFact.toLowerCase();
  const factIntact = chunks.some((c) =>
    c.text.toLowerCase().includes(normalizedFact)
  );

  return { chunks, avgTokens, brokenSentences, factIntact };
}
