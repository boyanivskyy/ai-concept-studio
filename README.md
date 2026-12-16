# AI Visuals — Interactive AI Engineering Guides

An interactive, zero-backend visual monograph for learning modern AI & LLM engineering from first principles to production depth. Built with a high-contrast Swiss Studio aesthetic, every concept pairs concise explanations with live, deterministic browser simulations—no API keys or servers required.

## Interactive Monographs

Organized across the three layers of the modern AI stack:

### Layer 1 · Model Core & Adaptation
- **Attention & Transformers** — Pronoun attention, Query/Key/Value matching, scaled dot-product softmax, multi-head attention, causal masking, and a KV-cache VRAM cost estimator.
- **Tokenization, Logits & Decoding** — Interactive BPE tokenizer, temperature / top-p / top-k decoding sampler, constrained JSON generation, and token cost explorer.
- **Fine-Tuning, LoRA & Reasoning Models** — Prompting vs. RAG vs. fine-tuning strategy selector, LoRA rank & trainable parameter math, and test-time compute scaling.

### Layer 2 · Knowledge & Quality
- **Retrieval-Augmented Generation (RAG)** — Open-book vs. closed-book comparison, full pipeline stepper, live chunking lab, 2D vector space, hybrid search (BM25 + dense + RRF), reranking, and the RAG Triad.
- **Evals & Observability** — `pass@k` reliability math, LLM-as-a-judge rubric calibration, prompt diff evaluations, and trace waterfall inspection.

### Layer 3 · Product & Autonomy
- **AI Agents** — Workflow vs. agent spectrum, ReAct reasoning loop, structured tool calling, short/long-term memory, security guardrails, and multi-agent orchestration patterns.
- **Streaming & Generative UI** — TTFT vs. tokens/sec latency simulator, SSE partial JSON streaming parser, and typed generative UI rendering.

## Features

- **Deterministic Browser Labs** — Pure TypeScript simulation engines (`engine/`) separated cleanly from UI components (`visuals/`).
- **Command Palette (`Cmd+K` / `Ctrl+K`)** — Switch topics, inspect the interactive AI Stack Map, or search the built-in engineering glossary.
- **Active Learning Tools** — Guided lab missions, quick knowledge checks with local mastery tracking, reading progress indicators, and printable PDF cheat sheets.
- **Shareable Deep Links** — URL hash syncing for direct links to any monograph and section.
- **Light & Dark Modes** — High-contrast Swiss Studio themes with `tabular-nums` precision typography.

## Tech Stack

- **React 19** + **TypeScript 5.7** (`strict: true`)
- **Vite 6** (with `React.lazy` code splitting per monograph)
- **Lucide React** icons + custom inline SVG visualizations

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Typecheck
npm run typecheck

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```text
ai-concept-studio/
├── AGENTS.md              # Architecture & design system guidelines
├── src/
│   ├── components/
│   │   ├── layout/        # TopNav (Cmd+K modal, Stack Map) & ConceptShell
│   │   └── ui/            # InteractiveFrame, QuickCheck, CheatSheetDrawer, Callout
│   ├── concepts/
│   │   ├── registry.ts    # Central concept registry
│   │   ├── attention/     # Attention & Transformers monograph
│   │   ├── tokenization/  # Tokenization, Logits & Decoding monograph
│   │   ├── finetuning/    # Fine-Tuning, LoRA & Reasoning monograph
│   │   ├── rag/           # RAG monograph
│   │   ├── evals/         # Evals & Observability monograph
│   │   ├── agents/        # AI Agents monograph
│   │   └── streaming/     # Streaming & Generative UI monograph
│   ├── data/              # Searchable AI engineering glossary
│   ├── styles/            # Design tokens & global Swiss Studio styles
│   └── utils/             # Reading progress, mastery tracking, theme persistence
```

See [AGENTS.md](./AGENTS.md) for architecture conventions and how to add a new concept monograph.
