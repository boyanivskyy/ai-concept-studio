import { lazy } from 'react';
import type { ConceptDefinition } from '../types';

const StreamingConcept = lazy(() =>
  import('./StreamingConcept').then((m) => ({ default: m.StreamingConcept }))
);

export const streamingConcept: ConceptDefinition = {
  id: 'streaming',
  number: '06',
  label: 'Streaming UI',
  tagline:
    'SSE ReadableStreams, partial JSON hydration, TTFT vs. TPS UX, and typed Generative UI.',
  status: 'available',
  estimatedMinutes: 10,
  totalMissions: 3,
  totalChecks: 3,
  cheatSheet: {
    oneLiner:
      'Streaming & Generative UI turn slow, multi-second LLM token loops into instant, interactive React interfaces using SSE ReadableStreams, Partial JSON hydration, and typed design-system components.',
    mentalModels: [
      {
        title: 'SSE + Partial JSON = Progressive Hydration',
        summary:
          'Auto-close in-flight JSON quotes/braces on every chunk so UI fields render live while native JSON.parse() would still throw.',
      },
      {
        title: 'TTFT Is Responsiveness; TPS Is Fluidity',
        summary:
          'Users read at ~6 tok/s. Keeping TTFT under 600ms makes a 5-second generation feel 8× faster than a blocking REST spinner.',
      },
      {
        title: 'Typed Generative UI > Raw HTML',
        summary:
          'LLM emits { component, props } validated by Zod; your frontend renders audited React components with real buttons and zero XSS.',
      },
    ],
    keyFormulas: [
      {
        label: 'Perceived Speedup (Streaming vs Blocking)',
        formula: 'Speedup = (TTFT + OutputTokens / TPS) / TTFT',
        note: 'Longer outputs amplify the UX win of streaming.',
      },
    ],
    useWhen: [
      'Any user-facing LLM feature taking > 800ms end-to-end.',
      'AI responses that contain structured metrics, tables, or clickable actions.',
      'Agentic UIs where users need live visibility into which tool is running.',
    ],
    avoidWhen: [
      'Background async batch jobs or webhook workers with no human waiting.',
      'Rendering raw LLM-generated HTML/JS directly into the DOM (XSS risk).',
    ],
    failureModes: [
      {
        name: 'Buffered Proxy Breaks Streaming',
        symptom: 'SSE works on localhost but arrives all at once in production.',
        fix: 'Disable Nginx/CDN response buffering (X-Accel-Buffering: no) and flush chunks immediately.',
      },
      {
        name: 'Orphaned Streams & Race Conditions',
        symptom: 'User sends a second message and old chunks interleave into the new answer.',
        fix: 'Tie every stream to an AbortController and abort on new submit or unmount.',
      },
      {
        name: 'Markdown Wall Fatigue',
        symptom: 'Users copy-paste values out of chat bubbles into another dashboard.',
        fix: 'Emit constrained JSON payloads mapped to interactive design-system cards.',
      },
    ],
  },
  sections: [
    {
      id: 'sse-partial-json',
      number: '01',
      level: 'Foundations',
      title: 'SSE Streams & Partial JSON Parsing (Hydrating Before the Closing Brace)',
      shortTitle: 'SSE & Partial JSON',
    },
    {
      id: 'ttft-vs-tps',
      number: '02',
      level: 'Core Mechanics',
      title: 'Perceived Latency: TTFT vs. TPS & Cancellation Discipline',
      shortTitle: 'TTFT vs. TPS',
    },
    {
      id: 'generative-ui',
      number: '03',
      level: 'Production',
      title: 'Beyond Chat Bubbles: Typed Generative UI & Optimistic Tool States',
      shortTitle: 'Generative UI',
    },
  ],
  Component: StreamingConcept,
};
