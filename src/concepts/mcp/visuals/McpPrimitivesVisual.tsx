import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { MCP_PRIMITIVES } from '../data/mcpData';

export function McpPrimitivesVisual() {
  const [selectedId, setSelectedId] = useState<'tool' | 'resource' | 'prompt'>('tool');
  const [visitedIds, setVisitedIds] = useState<string[]>(['tool']);

  const item =
    MCP_PRIMITIVES.find((p) => p.id === selectedId) ?? MCP_PRIMITIVES[0];

  function handleSelect(id: 'tool' | 'resource' | 'prompt') {
    setSelectedId(id);
    setVisitedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  return (
    <InteractiveFrame
      title="Lab 02 · The 3 MCP Primitives: Tools vs. Resources vs. Prompts"
      hint="Inspect all 3 primitives to understand who controls each one (Model vs. App vs. User)"
      mission={{
        conceptId: 'mcp',
        id: 'mcp-primitives',
        goal: 'Inspect all 3 MCP primitives (Tools, Resources, and Prompts) to compare their control boundaries.',
        completed: visitedIds.length === 3,
        successNote:
          'All 3 primitives mastered! Remember the control rule: Tools are model-controlled, Resources are app-controlled read-only context, and Prompts are user-invoked templates.',
      }}
    >
      <div className="control-row">
        {MCP_PRIMITIVES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`btn ${p.id === item.id ? 'btn--blue' : ''}`}
            onClick={() => handleSelect(p.id)}
          >
            {p.name} ({visitedIds.includes(p.id) ? '✓' : '·'})
          </button>
        ))}
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Primitive</div>
          <div className="metric-cell__val">{item.name}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Control Owner</div>
          <div className="metric-cell__val" style={{ fontSize: '0.86rem', color: 'var(--accent-blue)' }}>
            {item.controlledBy}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">REST / Web Analogy</div>
          <div className="metric-cell__val" style={{ fontSize: '0.88rem' }}>
            {item.httpAnalogy}
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Real-World Usage &amp; Wire Shape</span>
        </div>
        <p style={{ fontSize: '0.88rem', marginBottom: '0.6rem' }}>
          <strong>Example use cases:</strong> {item.useCase}
        </p>
        <div className="code-block" style={{ margin: '0.4rem 0 0.75rem', fontSize: '0.76rem' }}>
          {item.examplePayload}
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', margin: 0 }}>
          <strong>When to choose {item.name}:</strong> {item.whenToUse}
        </p>
      </div>
    </InteractiveFrame>
  );
}
