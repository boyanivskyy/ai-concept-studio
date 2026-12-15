import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, ChevronRight } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { parsePartialIncidentJson } from '../engine/streamSim';
import { SSE_JSON_CHUNKS } from '../data/streamData';

export function SsePartialJsonVisual() {
  const [chunkCount, setChunkCount] = useState(2);
  const [playing, setPlaying] = useState(false);

  const rawBuffer = useMemo(
    () => SSE_JSON_CHUNKS.slice(0, chunkCount).join(''),
    [chunkCount]
  );

  const parsed = useMemo(() => parsePartialIncidentJson(rawBuffer), [rawBuffer]);

  useEffect(() => {
    if (!playing) return;
    if (chunkCount >= SSE_JSON_CHUNKS.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setChunkCount((c) => Math.min(SSE_JSON_CHUNKS.length, c + 1));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [playing, chunkCount]);

  return (
    <InteractiveFrame
      title="Lab 01 · SSE Token Stream + Progressive Partial-JSON Hydration"
      hint="Step through Server-Sent Event chunks and watch the React card render BEFORE the closing } arrives"
      mission={{
        conceptId: 'streaming',
        id: 'stream-partial-json',
        goal: 'Stream all 7 SSE chunks to completion so strict JSON.parse() finally succeeds while observing how the card hydrated early.',
        completed: chunkCount === SSE_JSON_CHUNKS.length && parsed.isValidStrictJson,
        successNote:
          'Stream complete! Notice that 4 of 5 UI fields were already rendered and readable while standard JSON.parse() was still throwing SyntaxError.',
      }}
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${playing ? 'btn--red' : 'btn--blue'}`}
          onClick={() => {
            if (chunkCount >= SSE_JSON_CHUNKS.length) setChunkCount(1);
            setPlaying((p) => !p);
          }}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? 'Pause' : 'Play SSE Stream'}
        </button>

        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setChunkCount((c) => Math.min(SSE_JSON_CHUNKS.length, c + 1));
          }}
          disabled={chunkCount >= SSE_JSON_CHUNKS.length}
        >
          Next Chunk <ChevronRight size={14} />
        </button>

        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setChunkCount(1);
          }}
        >
          <RotateCcw size={13} /> Reset
        </button>

        <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
          Chunk {chunkCount} / {SSE_JSON_CHUNKS.length}
        </span>
      </div>

      <div className="split-2">
        {/* Left: Raw SSE Buffer */}
        <div className="panel panel--white">
          <div className="panel__kicker">
            <span>Raw SSE Buffer (Wire View)</span>
            <span
              className="mono"
              style={{
                color: parsed.isValidStrictJson
                  ? 'var(--accent-green)'
                  : 'var(--accent-red)',
              }}
            >
              JSON.parse(): {parsed.isValidStrictJson ? 'VALID' : 'SyntaxError'}
            </span>
          </div>
          <div
            className="code-block"
            style={{ margin: '0.4rem 0 0', minHeight: '148px', whiteSpace: 'pre-wrap' }}
          >
            {rawBuffer}
            {!parsed.isValidStrictJson && (
              <span style={{ color: 'var(--accent-amber)' }}>▌</span>
            )}
          </div>
        </div>

        {/* Right: Progressive React Card */}
        <div className="panel">
          <div className="panel__kicker">
            <span>Live React UI (Partial JSON Parser)</span>
            <span className="mono" style={{ color: 'var(--accent-green)' }}>
              {parsed.hydratedFields}/5 fields hydrated
            </span>
          </div>

          <div
            style={{
              border: '1px solid var(--border-mid)',
              background: 'var(--bg-canvas)',
              padding: '0.85rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong className="mono" style={{ fontSize: '0.9rem' }}>
                {parsed.service ?? 'Loading service...'}
              </strong>
              <span
                className="mono"
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '0.15rem 0.45rem',
                  background: parsed.severity ? 'var(--accent-red-soft)' : 'var(--bg-subtle)',
                  color: parsed.severity ? 'var(--accent-red)' : 'var(--ink-muted)',
                }}
              >
                {parsed.severity ?? '—'}
              </span>
            </div>

            <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              5xx Rate:{' '}
              <strong>
                {parsed.errorRatePct !== undefined ? `${parsed.errorRatePct}%` : 'streaming...'}
              </strong>
            </div>

            <div style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', minHeight: '2.5em' }}>
              {parsed.summary ?? (
                <span style={{ color: 'var(--ink-muted)' }}>Waiting for summary tokens...</span>
              )}
            </div>

            <div
              className="mono"
              style={{
                fontSize: '0.76rem',
                padding: '0.45rem 0.6rem',
                background: parsed.recommendedAction
                  ? 'var(--accent-blue-soft)'
                  : 'var(--bg-subtle)',
                color: parsed.recommendedAction ? 'var(--accent-blue)' : 'var(--ink-muted)',
              }}
            >
              Action: {parsed.recommendedAction ?? 'pending...'}
            </div>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
