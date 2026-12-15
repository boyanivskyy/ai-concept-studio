import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const AgentsConcept = lazy(() =>
  import('./AgentsConcept').then((m) => ({ default: m.AgentsConcept }))
);

export const agentsConcept: ConceptDefinition = {
  id: 'agents',
  number: '03',
  label: 'AI Agents',
  tagline:
    'Tool calling, ReAct loops, memory architectures, multi-agent topologies, and production guardrails.',
  status: 'available',
  estimatedMinutes: 15,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'An AI Agent is a simple while-loop where an LLM decides which tools to call, observes real-world results, and iterates until the goal is complete — bounded by deterministic host guardrails.',
    mentalModels: [
      {
        title: 'Workflow vs. Agent = Control Flow',
        summary:
          'In a workflow, your code owns the control graph. In an agent, the LLM chooses the next step dynamically based on observations.',
      },
      {
        title: 'The LLM Never Runs Tools',
        summary:
          'The model only outputs structured JSON (tool name + args). Your host runtime validates, authorizes, executes, and feeds the result back.',
      },
      {
        title: 'Context Engineering > Prompt Magic',
        summary:
          'Tool outputs are the #1 consumer of tokens. Compaction, selective memory, and subagent isolation prevent Context Rot.',
      },
    ],
    keyFormulas: [
      {
        label: 'Compounding Step Reliability',
        formula: 'P(end-to-end) = p^k   (e.g., 0.90^10 = 34.9%)',
        note: 'Long unverified loops fail exponentially. Keep loops short, deterministic where possible, and add verification steps.',
      },
      {
        label: 'The ReAct Loop',
        formula: 'while (!done && steps < MAX): Thought -> Action(JSON) -> Observation',
        note: 'Always enforce hard step, token, and wall-clock budgets in the host runtime.',
      },
      {
        label: 'Lethal Trifecta of Prompt Injection',
        formula: 'Private Data + Untrusted Input + External Write Tool',
        note: 'When all three coexist without deterministic approval gates, untrusted text can hijack the agent.',
      },
    ],
    useWhen: [
      'The path to the solution is unknown upfront and depends on intermediate tool outputs (debugging, research, triage).',
      'Task requires combining multiple tools (search, code execution, APIs) with judgment.',
      'Errors can be caught via verification tools (tests, linters, schema validators) or human approval.',
    ],
    avoidWhen: [
      'A deterministic workflow or single structured LLM call already solves the problem reliably.',
      'Strict sub-second latency or 99.99% deterministic compliance is required.',
      'Spawning multi-agent swarms when a single well-tooled agent with clean context suffices.',
    ],
    failureModes: [
      {
        name: 'Context Rot & Window Overflow',
        symptom: 'After 8+ tool calls, the agent forgets original constraints or repeats failed actions.',
        fix: 'Truncate noisy tool outputs, trigger auto-compaction, and isolate heavy exploration in subagents.',
      },
      {
        name: 'Indirect Prompt Injection',
        symptom: 'Malicious instructions hidden inside a webpage, email, or ticket hijack tool calls.',
        fix: 'Treat tool outputs as untrusted data, apply least-privilege scopes, and require HITL on write/external actions.',
      },
      {
        name: 'Infinite Retry Loops',
        symptom: 'Agent calls the same failing tool repeatedly, burning tokens and latency.',
        fix: 'Enforce max_steps, detect repeated identical calls, and return actionable error messages to the model.',
      },
    ],
  },
  sections: [
    {
      id: 'workflow-vs-agent',
      number: '01',
      level: 'Foundations',
      title: 'Workflow vs. AI Agent: Who Controls the Loop?',
      shortTitle: 'Workflow vs. Agent',
    },
    {
      id: 'react-loop',
      number: '02',
      level: 'Foundations',
      title: 'The Core Loop: ReAct (Thought -> Action -> Observation)',
      shortTitle: 'ReAct Loop',
    },
    {
      id: 'tool-calling',
      number: '03',
      level: 'Core Mechanics',
      title: 'Tool Calling: Structured JSON Schemas & Host Execution',
      shortTitle: 'Tool Calling & JSON',
    },
    {
      id: 'agent-memory',
      number: '04',
      level: 'Core Mechanics',
      title: 'Agent Memory: Working Context, Compaction & Long-Term Stores',
      shortTitle: 'Memory & Compaction',
    },
    {
      id: 'multi-agent',
      number: '05',
      level: 'Deep Dive',
      title: 'Planning & Multi-Agent Patterns (And When Not to Use Them)',
      shortTitle: 'Multi-Agent Patterns',
    },
    {
      id: 'guardrails',
      number: '06',
      level: 'Production',
      title: 'Guardrails, Sandboxing, HITL & Prompt Injection Defense',
      shortTitle: 'Guardrails & HITL',
    },
  ],
  Component: AgentsConcept,
};
