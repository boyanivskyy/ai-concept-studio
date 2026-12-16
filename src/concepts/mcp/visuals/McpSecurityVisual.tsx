import { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { MCP_SECURITY_SCENARIOS } from '../data/mcpData';

export function McpSecurityVisual() {
  const [scenarioId, setScenarioId] = useState(MCP_SECURITY_SCENARIOS[0].id);
  const [schemaPinning, setSchemaPinning] = useState(false);
  const [leastPrivilege, setLeastPrivilege] = useState(false);
  const [hitlGate, setHitlGate] = useState(false);

  const sc =
    MCP_SECURITY_SCENARIOS.find((s) => s.id === scenarioId) ??
    MCP_SECURITY_SCENARIOS[0];

  const blocked =
    (!sc.needsSchemaPinning || schemaPinning) &&
    (!sc.needsLeastPrivilege || leastPrivilege) &&
    (!sc.needsHitl || hitlGate);

  return (
    <InteractiveFrame
      title="Lab 03 · MCP Security: Tool Poisoning & Least-Privilege OAuth"
      hint="Enable the right host-level defenses to block Tool Poisoning and Over-Privileged writes"
      mission={{
        conceptId: 'mcp',
        id: 'mcp-security',
        goal: 'Defend against the active MCP attack scenario by turning on the required host-level security controls.',
        completed: blocked,
        successNote:
          'Attack neutralized! Never blindly trust third-party MCP servers — pin tool schemas/hashes, issue read-only OAuth scopes by default, and gate mutations with HITL.',
      }}
    >
      <div className="control-row">
        {MCP_SECURITY_SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === sc.id ? 'btn--active' : ''}`}
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="split-3" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className={`btn ${schemaPinning ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() => setSchemaPinning((v) => !v)}
        >
          <span>Schema Pinning / Audit</span>
          <span className="mono">{schemaPinning ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${leastPrivilege ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() => setLeastPrivilege((v) => !v)}
        >
          <span>Read-Only OAuth Scope</span>
          <span className="mono">{leastPrivilege ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${hitlGate ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() => setHitlGate((v) => !v)}
        >
          <span>HITL Approval Gate</span>
          <span className="mono">{hitlGate ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '0.9rem' }}>
        <div className="panel__kicker">
          <span>Attack Vector · {sc.label}</span>
        </div>
        <p style={{ fontSize: '0.86rem', marginBottom: '0.5rem' }}>
          {sc.attackDescription}
        </p>
        <div className="code-block" style={{ margin: 0, fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}>
          {sc.maliciousSnippet}
        </div>
      </div>

      <div className={`panel ${blocked ? 'panel--green' : 'panel--red'}`}>
        <div className="panel__kicker">
          <span>{blocked ? 'DEFENDED · Attack Blocked' : 'VULNERABLE · Compromise Possible'}</span>
          {blocked ? <ShieldCheck size={15} /> : <ShieldAlert size={15} />}
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
          {blocked
            ? 'Your MCP Host intercepted the attack deterministically before the LLM or server could cause harm.'
            : 'Toggle the missing host defense switches above to neutralize this MCP attack vector.'}
        </div>
      </div>
    </InteractiveFrame>
  );
}
