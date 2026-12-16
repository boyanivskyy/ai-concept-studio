import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { MCP_HANDSHAKE_STEPS } from '../data/mcpData';

export function McpHandshakeVisual() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = MCP_HANDSHAKE_STEPS[stepIdx];

  return (
    <InteractiveFrame
      title="Lab 01 · Live MCP JSON-RPC Handshake & Tool Discovery"
      hint="Step through initialize -> tools/list -> tools/call to see how any Host talks to any MCP Server"
      mission={{
        conceptId: 'mcp',
        id: 'mcp-handshake',
        goal: 'Step all the way to Step 4 (tools/call) to watch the host invoke a dynamically discovered database tool.',
        completed: stepIdx === MCP_HANDSHAKE_STEPS.length - 1,
        successNote:
          'Full MCP lifecycle complete! Because tools/list returns standard JSON Schemas, any MCP-compatible Host can use any MCP Server with zero custom integration code.',
      }}
    >
      <div className="control-row">
        {MCP_HANDSHAKE_STEPS.map((s, idx) => (
          <button
            key={s.step}
            type="button"
            className={`btn ${idx === stepIdx ? 'btn--blue' : ''}`}
            onClick={() => setStepIdx(idx)}
          >
            {s.step}. {s.method}
          </button>
        ))}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.35rem' }}>
          <button
            type="button"
            className="btn"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            aria-label="Previous step"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="btn"
            disabled={stepIdx === MCP_HANDSHAKE_STEPS.length - 1}
            onClick={() =>
              setStepIdx((i) => Math.min(MCP_HANDSHAKE_STEPS.length - 1, i + 1))
            }
            aria-label="Next step"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="split-2">
        <div className="panel panel--white">
          <div className="panel__kicker">
            <span>{current.direction}</span>
            <span className="mono">{current.method}</span>
          </div>
          <h4 style={{ fontSize: '1.05rem', marginBottom: '0.45rem' }}>
            Step {current.step}: {current.title}
          </h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            {current.explanation}
          </p>
          <div className="panel panel--blue" style={{ marginTop: '0.85rem', fontSize: '0.8rem' }}>
            <strong>M × N → M + N:</strong> Without MCP, 5 AI apps × 20 tools = 100 custom connectors. With MCP, each app implements 1 Client and each tool implements 1 Server = 25 total!
          </div>
        </div>

        <div className="panel">
          <div className="panel__kicker">
            <span>Wire Payload (JSON-RPC 2.0)</span>
            <span className="mono">stdio / Streamable HTTP</span>
          </div>
          <div className="code-block" style={{ margin: '0.35rem 0 0', fontSize: '0.74rem' }}>
            {current.jsonRpc}
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
