import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeMemoryBudget } from '../engine/agentSim';
import { AGENT_MEMORY_TURNS } from '../data/agentsData';

export function AgentMemoryVisual() {
  const [turn, setTurn] = useState(5);
  const [compaction, setCompaction] = useState(false);

  const snap = useMemo(
    () => computeMemoryBudget(AGENT_MEMORY_TURNS, turn, compaction, 16000),
    [turn, compaction]
  );

  const pct = (n: number) => `${Math.min(100, (n / snap.windowLimit) * 100).toFixed(1)}%`;

  return (
    <InteractiveFrame
      title="Lab 04 · Agent Context Window & Auto-Compaction"
      hint="Advance turns to see tool logs fill the window, then toggle Auto-Compaction ON"
      mission={{
        conceptId: 'agents',
        id: 'agents-memory',
        goal: 'Advance to the final turn with Auto-Compaction ON so the agent stays under the 16,000-token budget instead of overflowing.',
        completed:
          turn === AGENT_MEMORY_TURNS.length &&
          compaction &&
          snap.status !== 'overflow',
        successNote:
          'Overflow prevented! Summarizing older tool logs reclaims context budget while keeping the system prompt and recent observations intact.',
      }}
    >
      <div className="control-row" style={{ gap: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${!compaction ? 'btn--red' : ''}`}
            onClick={() => setCompaction(false)}
          >
            Raw History (No Compaction)
          </button>
          <button
            type="button"
            className={`btn ${compaction ? 'btn--blue' : ''}`}
            onClick={() => setCompaction(true)}
          >
            Auto-Compaction ON
          </button>
        </div>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Session Turn</span>
            <span className="mono">
              Turn {turn} / {AGENT_MEMORY_TURNS.length}
            </span>
          </span>
          <input
            type="range"
            min={1}
            max={AGENT_MEMORY_TURNS.length}
            step={1}
            value={turn}
            onChange={(e) => setTurn(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Tokens Used</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                snap.status === 'overflow'
                  ? 'var(--accent-red)'
                  : snap.status === 'crowded'
                  ? 'var(--accent-amber)'
                  : 'var(--accent-green)',
            }}
          >
            {snap.totalUsed.toLocaleString()} / {snap.windowLimit.toLocaleString()}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Tool Output Share</div>
          <div className="metric-cell__val">
            {Math.round((snap.toolOutputTokens / Math.max(1, snap.totalUsed)) * 100)}%
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Window Health</div>
          <div
            className="metric-cell__val"
            style={{
              fontSize: '0.88rem',
              color:
                snap.status === 'overflow'
                  ? 'var(--accent-red)'
                  : snap.status === 'crowded'
                  ? 'var(--accent-amber)'
                  : 'var(--accent-green)',
            }}
          >
            {snap.status === 'overflow'
              ? 'OVERFLOW (Truncated!)'
              : snap.status === 'crowded'
              ? 'Crowded (Context rot)'
              : 'Healthy headroom'}
          </div>
        </div>
      </div>

      {/* Stacked Budget Bar */}
      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Working Memory (Context Window Breakdown)</span>
          <span className="mono">{snap.utilizationPct}% full</span>
        </div>

        <div
          style={{
            height: '26px',
            background: 'var(--bg-subtle)',
            display: 'flex',
            overflow: 'hidden',
            marginTop: '0.5rem',
            marginBottom: '0.75rem',
            border: '1px solid var(--border-mid)',
          }}
        >
          <div
            title="System Prompt & Tool Schemas"
            style={{ width: pct(snap.systemTokens), background: 'var(--ink-muted)' }}
          />
          {snap.compactedSummaryTokens > 0 && (
            <div
              title="Compacted Summary of Old Turns"
              style={{ width: pct(snap.compactedSummaryTokens), background: 'var(--accent-green)' }}
            />
          )}
          <div
            title="Recent Conversation"
            style={{ width: pct(snap.conversationTokens), background: 'var(--accent-blue)' }}
          />
          <div
            title="Tool Outputs (Logs / File Reads)"
            style={{ width: pct(snap.toolOutputTokens), background: 'var(--accent-amber)' }}
          />
        </div>

        <div
          className="mono"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.72rem',
            color: 'var(--ink-secondary)',
          }}
        >
          <span>■ System + Schemas: {snap.systemTokens}</span>
          {snap.compactedSummaryTokens > 0 && (
            <span style={{ color: 'var(--accent-green)' }}>
              ■ Compacted Summary: {snap.compactedSummaryTokens}
            </span>
          )}
          <span style={{ color: 'var(--accent-blue)' }}>
            ■ Messages: {snap.conversationTokens}
          </span>
          <span style={{ color: 'var(--accent-amber)' }}>
            ■ Raw Tool Outputs: {snap.toolOutputTokens}
          </span>
        </div>
      </div>
    </InteractiveFrame>
  );
}
