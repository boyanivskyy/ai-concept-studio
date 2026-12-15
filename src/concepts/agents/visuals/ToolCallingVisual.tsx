import { useState } from 'react';
import { Wrench, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { AGENT_TOOLS, TOOL_PROMPT_PRESETS } from '../data/agentsData';

export function ToolCallingVisual() {
  const [promptId, setPromptId] = useState(TOOL_PROMPT_PRESETS[0].id);
  const [enabledTools, setEnabledTools] = useState<string[]>([
    'query_sql',
    'get_weather',
    'send_slack',
  ]);

  const preset =
    TOOL_PROMPT_PRESETS.find((p) => p.id === promptId) ??
    TOOL_PROMPT_PRESETS[0];

  const hasRequiredTool = enabledTools.includes(preset.requiredTool);

  function toggleTool(name: string) {
    setEnabledTools((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  }

  return (
    <InteractiveFrame
      title="Lab 03 · Tool Calling & JSON Schema Dispatch"
      hint="Toggle tools ON/OFF to see how the LLM selects a tool — or refuses when it lacks access"
    >
      <div className="control-row">
        {TOOL_PROMPT_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === preset.id ? 'btn--active' : ''}`}
            onClick={() => setPromptId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tool Toggles */}
      <div className="split-3" style={{ marginBottom: '1rem' }}>
        {AGENT_TOOLS.map((tool) => {
          const enabled = enabledTools.includes(tool.name);
          return (
            <button
              key={tool.name}
              type="button"
              onClick={() => toggleTool(tool.name)}
              style={{
                textAlign: 'left',
                padding: '0.65rem 0.75rem',
                cursor: 'pointer',
                border: enabled
                  ? '1.5px solid var(--accent-blue)'
                  : '1px solid var(--border-mid)',
                background: enabled ? 'var(--accent-blue-soft)' : 'var(--bg-paper)',
                color: 'var(--ink-primary)',
                opacity: enabled ? 1 : 0.6,
              }}
            >
              <div className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Wrench size={12} /> {tool.name}
                </span>
                <span style={{ color: enabled ? 'var(--accent-green)' : 'var(--ink-muted)' }}>
                  {enabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                {tool.description}
              </div>
            </button>
          );
        })}
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>User Message</span>
          <span className="mono">needs: {preset.requiredTool}</span>
        </div>
        <strong>“{preset.prompt}”</strong>
      </div>

      {hasRequiredTool ? (
        <div className="split-2">
          <div className="panel" style={{ background: 'var(--bg-ink)', borderColor: 'var(--border-mid)' }}>
            <div className="panel__kicker" style={{ color: '#a8a8b2' }}>
              <span>1. LLM Emits JSON (Does NOT run code!)</span>
            </div>
            <pre className="mono" style={{ margin: 0, fontSize: '0.74rem', color: '#93c5fd', whiteSpace: 'pre-wrap' }}>
              {preset.emittedCall}
            </pre>
            <div className="panel__kicker" style={{ color: '#a8a8b2', marginTop: '0.85rem' }}>
              <span>2. Your Host Runtime Executes &amp; Returns</span>
            </div>
            <pre className="mono" style={{ margin: 0, fontSize: '0.74rem', color: '#6ee7b7', whiteSpace: 'pre-wrap' }}>
              {preset.toolResult}
            </pre>
          </div>

          <div className="panel panel--green">
            <div className="panel__kicker">
              <span style={{ color: 'var(--accent-green)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <CheckCircle2 size={14} /> 3. LLM Synthesizes Final Reply
              </span>
            </div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-primary)' }}>
              “{preset.finalReply}”
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Notice the security boundary: the LLM only <em>requests</em> a JSON
              call; your application validates the arguments and executes the
              function.
            </p>
          </div>
        </div>
      ) : (
        <div className="panel panel--amber">
          <div className="panel__kicker">
            <span style={{ color: 'var(--accent-amber)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <AlertTriangle size={14} /> Missing Capability: {preset.requiredTool} is disabled
            </span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
            “I don’t have access to <code>{preset.requiredTool}</code> right now,
            so I cannot complete this request. Enable that tool above and try
            again.”
          </p>
        </div>
      )}
    </InteractiveFrame>
  );
}
