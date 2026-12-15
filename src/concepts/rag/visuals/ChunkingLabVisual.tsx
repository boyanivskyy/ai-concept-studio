import { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  chunkDocument,
  type ChunkStrategy,
} from '../engine/chunker';
import {
  CHUNKING_SAMPLE_DOC,
  CHUNKING_TARGET_FACT,
} from '../data/ragData';

const CHUNK_COLORS = [
  'rgba(22, 72, 216, 0.10)',
  'rgba(11, 138, 85, 0.10)',
  'rgba(224, 46, 30, 0.09)',
  'rgba(11, 11, 12, 0.07)',
];

const CHUNK_BORDERS = [
  'var(--accent-blue)',
  'var(--accent-green)',
  'var(--accent-red)',
  'var(--ink-primary)',
];

export function ChunkingLabVisual() {
  const [chunkSize, setChunkSize] = useState(180);
  const [overlap, setOverlap] = useState(35);
  const [strategy, setStrategy] = useState<ChunkStrategy>('fixed');
  const [selectedChunkId, setSelectedChunkId] = useState<number | null>(null);

  const stats = useMemo(
    () =>
      chunkDocument(
        CHUNKING_SAMPLE_DOC,
        chunkSize,
        overlap,
        strategy,
        CHUNKING_TARGET_FACT
      ),
    [chunkSize, overlap, strategy]
  );

  // Build character-level coverage map so we can highlight overlap zones
  const charSegments = useMemo(() => {
    const len = CHUNKING_SAMPLE_DOC.length;
    const owners: number[][] = Array.from({ length: len }, () => []);
    for (const chunk of stats.chunks) {
      for (let i = chunk.start; i < chunk.end; i += 1) {
        owners[i].push(chunk.id);
      }
    }

    const segments: Array<{ text: string; chunkIds: number[] }> = [];
    let start = 0;
    while (start < len) {
      const key = owners[start].join(',');
      let end = start + 1;
      while (end < len && owners[end].join(',') === key) {
        end += 1;
      }
      segments.push({
        text: CHUNKING_SAMPLE_DOC.slice(start, end),
        chunkIds: owners[start],
      });
      start = end;
    }
    return segments;
  }, [stats.chunks]);

  return (
    <InteractiveFrame
      title="Lab 03 · Live Chunking & Overlap Lab"
      hint="Adjust chunk size, overlap, and strategy — watch boundary splits & overlap stripes"
      mission={{
        conceptId: 'rag',
        id: 'rag-chunking',
        goal: 'Switch to Sentence-Aware chunking with zero mid-sentence cuts while keeping Total Chunks at 6 or fewer.',
        completed:
          strategy === 'sentence' &&
          stats.brokenSentences === 0 &&
          stats.chunks.length <= 6,
        successNote:
          'Zero broken sentences and compact chunk count — your retriever now indexes complete thoughts instead of severed clauses.',
      }}
    >
      <div className="control-row" style={{ gap: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${strategy === 'fixed' ? 'btn--active' : ''}`}
            onClick={() => setStrategy('fixed')}
          >
            Fixed-Size Window
          </button>
          <button
            type="button"
            className={`btn ${strategy === 'sentence' ? 'btn--blue' : ''}`}
            onClick={() => setStrategy('sentence')}
          >
            Sentence-Aware
          </button>
        </div>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Chunk Size</span>
            <span className="mono">{chunkSize} chars</span>
          </span>
          <input
            type="range"
            min={90}
            max={340}
            step={10}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Overlap</span>
            <span className="mono">{overlap} chars</span>
          </span>
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={overlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Live Metrics */}
      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Total Chunks</div>
          <div className="metric-cell__val">{stats.chunks.length}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Avg Tokens / Chunk</div>
          <div className="metric-cell__val">~{stats.avgTokens}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Mid-Sentence Cuts</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                stats.brokenSentences > 0
                  ? 'var(--accent-red)'
                  : 'var(--accent-green)',
            }}
          >
            {stats.brokenSentences}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Key Fact Intact?</div>
          <div
            className="metric-cell__val"
            style={{
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              color: stats.factIntact
                ? 'var(--accent-green)'
                : 'var(--accent-red)',
            }}
          >
            {stats.factIntact ? (
              <>
                <CheckCircle2 size={15} /> Yes
              </>
            ) : (
              <>
                <AlertTriangle size={15} /> Split!
              </>
            )}
          </div>
        </div>
      </div>

      {/* Highlighted Source Document */}
      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Document View · Striped amber = overlap shared by 2 chunks</span>
          <span className="mono">{CHUNKING_SAMPLE_DOC.length} chars</span>
        </div>
        <div style={{ fontSize: '0.94rem', lineHeight: 1.85 }}>
          {charSegments.map((seg, idx) => {
            const isOverlap = seg.chunkIds.length > 1;
            const primaryId = seg.chunkIds[0] ?? 1;
            const isDimmed =
              selectedChunkId !== null && !seg.chunkIds.includes(selectedChunkId);

            return (
              <span
                key={idx}
                className={isOverlap ? 'chunk-overlap-stripe' : undefined}
                style={{
                  backgroundColor: isOverlap
                    ? undefined
                    : CHUNK_COLORS[(primaryId - 1) % CHUNK_COLORS.length],
                  opacity: isDimmed ? 0.28 : 1,
                  padding: '0.08rem 0',
                  transition: 'opacity 120ms ease',
                }}
              >
                {seg.text}
              </span>
            );
          })}
        </div>
      </div>

      {/* Individual Chunk Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '0.65rem',
        }}
      >
        {stats.chunks.map((chunk) => {
          const isSelected = selectedChunkId === chunk.id;
          const borderColor = CHUNK_BORDERS[(chunk.id - 1) % CHUNK_BORDERS.length];
          return (
            <button
              key={chunk.id}
              type="button"
              onMouseEnter={() => setSelectedChunkId(chunk.id)}
              onMouseLeave={() => setSelectedChunkId(null)}
              onClick={() =>
                setSelectedChunkId((prev) => (prev === chunk.id ? null : chunk.id))
              }
              style={{
                textAlign: 'left',
                padding: '0.7rem',
                background: isSelected ? 'var(--bg-paper)' : 'var(--bg-canvas)',
                border: '1px solid var(--border-mid)',
                borderTop: `3px solid ${borderColor}`,
                cursor: 'pointer',
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--ink-muted)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '0.35rem',
                }}
              >
                <strong style={{ color: 'var(--ink-primary)' }}>
                  CHUNK #{chunk.id}
                </strong>
                <span>
                  ~{chunk.approxTokens} tok
                  {chunk.overlapWithPrev > 0 ? ` · +${chunk.overlapWithPrev}ov` : ''}
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.78rem',
                  lineHeight: 1.45,
                  color: 'var(--ink-secondary)',
                }}
              >
                “{chunk.text.trim()}”
              </div>
            </button>
          );
        })}
      </div>
    </InteractiveFrame>
  );
}
