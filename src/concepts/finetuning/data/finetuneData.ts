export interface StrategyScenario {
  id: string;
  label: string;
  problem: string;
  recommended: 'Prompting' | 'RAG' | 'Fine-Tuning (LoRA)';
  why: string;
  wrongChoiceTrap: string;
  scores: {
    prompting: { fit: 'High' | 'Medium' | 'Low'; note: string };
    rag: { fit: 'High' | 'Medium' | 'Low'; note: string };
    finetuning: { fit: 'High' | 'Medium' | 'Low'; note: string };
  };
}

export const STRATEGY_SCENARIOS: StrategyScenario[] = [
  {
    id: 'fresh-docs',
    label: 'Live Internal Docs & Pricing',
    problem:
      'Support bot must answer questions over 12,000 Notion pages and pricing tables that change every week, with clickable citations.',
    recommended: 'RAG',
    why: 'RAG injects fresh, permission-scoped passages at query time with zero retraining and built-in citations.',
    wrongChoiceTrap:
      'Fine-tuning bakes static facts into weights — knowledge goes stale on day 2 and cannot enforce per-user access control.',
    scores: {
      prompting: { fit: 'Low', note: '12,000 pages cannot fit in one prompt.' },
      rag: { fit: 'High', note: 'Instant updates, citations, and access control.' },
      finetuning: { fit: 'Low', note: 'Expensive to retrain weekly; still hallucinates facts.' },
    },
  },
  {
    id: 'cheap-classifier',
    label: 'High-Volume Ticket Router (1M/day)',
    problem:
      'Classify 1 million daily customer tickets into 18 strict internal categories at <150ms latency and minimal cost.',
    recommended: 'Fine-Tuning (LoRA)',
    why: 'Distilling a Frontier model’s labels into a small fine-tuned 8B/Mini model cuts cost 20×, drops latency 5×, and eliminates giant 4,000-token few-shot prompts.',
    wrongChoiceTrap:
      'Sending 30 few-shot examples to a Frontier model 1M times/day burns tens of thousands of dollars per month.',
    scores: {
      prompting: { fit: 'Low', note: 'Few-shot Frontier prompts are too slow and costly at 1M/day.' },
      rag: { fit: 'Low', note: 'Not a knowledge-retrieval problem; it is a fixed-behavior task.' },
      finetuning: { fit: 'High', note: 'Small fine-tuned model matches Frontier accuracy at 1/20th cost.' },
    },
  },
  {
    id: 'brand-voice',
    label: 'Strict Domain Code / Dialect',
    problem:
      'Generate valid queries in a proprietary internal DSL / UI schema with consistent house conventions across every team.',
    recommended: 'Fine-Tuning (LoRA)',
    why: 'Fine-tuning excels at teaching *form, syntax, and domain style* that is awkward to describe in 5 pages of prompt rules.',
    wrongChoiceTrap:
      'Pure prompting drifts on subtle syntax rules once the prompt grows past 100 instructions.',
    scores: {
      prompting: { fit: 'Medium', note: 'Works for prototypes, drifts on subtle DSL rules.' },
      rag: { fit: 'Medium', note: 'Helpful for fetching DSL examples, pairs well with FT.' },
      finetuning: { fit: 'High', note: 'Internalizes exact syntax and conventions cleanly.' },
    },
  },
  {
    id: 'mvp-prototype',
    label: 'New AI Feature MVP (Week 1)',
    problem:
      'Ship a first version of an invoice extractor for 500 documents/day and validate product value this week.',
    recommended: 'Prompting',
    why: 'Start with a Frontier model + Constrained JSON + 5 few-shot examples. You get a working baseline in 1 hour and collect real data for future evals.',
    wrongChoiceTrap:
      'Jumping straight to fine-tuning in Week 1 wastes weeks before you even have a clean golden dataset.',
    scores: {
      prompting: { fit: 'High', note: 'Fastest path to production + zero training infra.' },
      rag: { fit: 'Low', note: 'Single invoice fits cleanly inside one prompt.' },
      finetuning: { fit: 'Low', note: 'Premature optimization without labeled data.' },
    },
  },
];
