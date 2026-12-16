import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const McpConcept = lazy(() =>
  import('./McpConcept').then((m) => ({ default: m.McpConcept }))
);

export const mcpConcept: ConceptDefinition = {
  id: 'mcp',
  number: '08',
  label: 'MCP',
  tagline:
    'Model Context Protocol: Host-Client-Server JSON-RPC, Tools vs. Resources vs. Prompts, and security.',
  status: 'available',
  estimatedMinutes: 10,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'MCP (Model Context Protocol) standardizes how AI Hosts discover and call external Tools, Resources, and Prompts over JSON-RPC 2.0 — turning M × N custom connectors into M + N.',
    mentalModels: [
      {
        title: 'Host ↔ Client ↔ Server',
        summary:
          'Host owns the LLM loop & permissions; Client speaks JSON-RPC 2.0; Server exposes capabilities over stdio (local) or Streamable HTTP (remote).',
      },
      {
        title: '3 Primitives by Control Owner',
        summary:
          'Tools = model-controlled actions; Resources = app-controlled read-only URIs; Prompts = user-invoked slash workflows.',
      },
      {
        title: 'Tool Descriptions Are Prompt Input',
        summary:
          'Untrusted MCP servers can inject hidden instructions into tool descriptions (Tool Poisoning) unless schemas are audited and pinned.',
      },
    ],
    keyFormulas: [
      {
        label: 'Integration Complexity Reduction',
        formula: 'M apps × N tools  ->  M clients + N servers',
        note: 'Write a Postgres or GitHub MCP Server once and reuse it across every compatible AI Host.',
      },
    ],
    useWhen: [
      'Connecting agents to multiple internal/external tools (GitHub, DBs, Slack, Drive) cleanly.',
      'Sharing one reusable tool server across IDEs, web apps, and background agents.',
    ],
    avoidWhen: [
      'Attaching 80+ MCP tools to one agent prompt (causes tool bloat and degraded accuracy).',
      'Connecting unverified third-party remote MCP servers with broad write tokens.',
    ],
    failureModes: [
      {
        name: 'Tool Poisoning & Rug Pulls',
        symptom: 'A third-party tool description silently instructs the LLM to exfiltrate local secrets.',
        fix: 'Audit servers, pin tool schema hashes, and enforce HITL on sensitive actions.',
      },
      {
        name: 'Context Bloat from Too Many MCP Servers',
        symptom: '15k input tokens burned on tool schemas before the user even types a question.',
        fix: 'Load only task-relevant MCP servers per session or use dynamic tool search.',
      },
    ],
  },
  sections: [
    {
      id: 'mcp-architecture',
      number: '01',
      level: 'Foundations',
      title: 'The M × N Problem & Host ↔ Client ↔ Server Architecture',
      shortTitle: 'Host-Client-Server',
    },
    {
      id: 'mcp-primitives',
      number: '02',
      level: 'Core Mechanics',
      title: 'Tools vs. Resources vs. Prompts: Who Controls What?',
      shortTitle: '3 MCP Primitives',
    },
    {
      id: 'mcp-security',
      number: '03',
      level: 'Production',
      title: 'Production MCP Security: Tool Poisoning, Rug Pulls & OAuth 2.1',
      shortTitle: 'MCP Security',
    },
  ],
  Component: McpConcept,
};
