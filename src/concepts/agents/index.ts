import type { ConceptDefinition } from '../types';
import { AgentsConcept } from './AgentsConcept';

export const agentsConcept: ConceptDefinition = {
  id: 'agents',
  number: '03',
  label: 'AI Agents',
  tagline:
    'Tool calling, ReAct loops, memory architectures, multi-agent topologies, and production guardrails.',
  status: 'available',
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
