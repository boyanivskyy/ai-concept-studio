import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeStreamRace } from '../engine/streamSim';

export function TtftVsTpsVisual() {
  const [ttftMs, setTtftMs] = useState(550);
  const [outputTokens, setOutputTokens] = useState(240);
  const [tps, setTps] = useState(45);

  const race = useMemo(
    () => computeStreamRace(ttftMs, outputTokens, tps),
    [ttftMs, outputTokens, tps]
  );

  const ttftPct = Math.min(100, (race.streamingTtftMs / race.streamingTotalMs) * 100);

  return (
    <InteractiveFrame
      title="Lab 02 · Perceived Latency: Blocking REST vs. Token Streaming"
      hint="Adjust TTFT, Output Tokens, and TPS to see why streaming feels 5–10× faster for identical backend time"
      mission={{
        conceptId: 'streaming',
        id: 'stream-ttft',
        goal: 'Tune TTFT and Output Length so Streaming achieves at least an 8× perceived speedup over a blocking REST response.',
        completed: race.perceivedSpeedupX >= 8,
        successNote:
          '8×+ perceived speedup! Even when total backend generation takes 5+ seconds, a sub-600ms TTFT makes the interface feel instantaneous.',
      }}
    >
      <div className="split-3" style={{ marginBottom: '1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>TTFT (Prefill)</span>
            <span className="mono">{ttftMs} ms</span>
          </span>
          <input
            type="range"
            min={200}
            max={2500}
            step={50}
            value={ttftMs}
            onChange={(e) => setTtftMs(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Output Length</span>
            <span className="mono">{outputTokens} tok</span>
          </span>
          <input
            type="range"
            min={60}
            max={600}
            step={20}
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Decode Speed (TPS)</span>
            <span className="mono">{tps} tok/s</span>
          </span>
          <input
            type="range"
            min={15}
            max={120}
            step={5}
            value={tps}
            onChange={(e) => setTps(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Blocking Wait (Blank UI)</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-red)' }}>
            {(race.blockingTotalMs / 1000).toFixed(2)}s
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Streaming Wait (TTFT)</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-green)' }}>
            {(race.streamingTtftMs / 1000).toFixed(2)}s
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Perceived Speedup</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {race.perceivedSpeedupX}× faster
          </div>
        </div>
      </div>

      <div className="panel panel--white" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div>
          <div className="panel__kicker">
            <span>Blocking REST (`await fetch()`)</span>
            <span className="mono">User stares at spinner for {(race.blockingTotalMs / 1000).toFixed(2)}s</span>
          </div>
          <div style={{ height: '20px', background: 'var(--accent-red-soft)', border: '1px solid var(--accent-red)' }} />
        </div>

        <div>
          <div className="panel__kicker">
            <span>SSE Streaming (`ReadableStream`)</span>
            <span className="mono">Reading starts at {(race.streamingTtftMs / 1000).toFixed(2)}s</span>
          </div>
          <div style={{ display: 'flex', height: '20px', border: '1px solid var(--border-mid)' }}>
            <div
              style={{
                width: `${ttftPct.toFixed(1)}%`,
                background: 'var(--accent-amber)',
              }}
              title="TTFT wait"
            />
            <div
              style={{
                flex: 1,
                background: 'var(--accent-green)',
              }}
              title="Live readable token stream"
            />
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
