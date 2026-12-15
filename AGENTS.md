# AGENTS.md — AI Concept Studio

This document defines the architecture, coding standards, and design principles for **AI Concept Studio** — an interactive visual monograph for understanding AI & ML concepts from first principles to production depth.

---

## 1. Architectural Principles

1. **Simple over clever**: Prefer plain TypeScript, small pure functions, and readable React components over heavy abstractions or unnecessary libraries.
2. **Concept-modular by design**: Every top-level tab is a self-contained concept module under `src/concepts/<concept-id>/`. Adding a new concept never requires rewriting the shell.
3. **Engine / UI separation**: Simulation math, text chunking, vector scoring, and sample datasets live in pure TypeScript modules (`engine/` and `data/`). React components (`visuals/` and `sections/`) only render state and handle interaction.
4. **Zero-backend & offline-first**: All interactive visualizations run deterministically in the browser with realistic simulated data — no API keys or servers required.
5. **Progressive pedagogy**: Every concept starts intuitive and visual (`Foundations`), builds mechanical intuition (`Core Mechanics`), exposes math and edge cases (`Deep Dive`), and finishes with real-world failure modes and evaluation (`Production`).

---

## 2. Directory Structure

```text
ai-concept-studio/
├── AGENTS.md                   # This file: architecture & engineering standards
├── index.html                  # Fonts & root mount
├── package.json                # Minimal dependencies & scripts
├── tsconfig.json               # Strict TypeScript configuration
├── vite.config.ts              # Vite build config
└── src/
    ├── main.tsx                # App entry point
    ├── App.tsx                 # Top-level concept tab router & layout shell
    ├── styles/
    │   ├── tokens.css          # Swiss Studio design tokens (colors, type, spacing)
    │   └── global.css          # Base reset, typography, layout primitives, visual widgets
    ├── components/
    │   ├── layout/
    │   │   ├── TopNav.tsx      # Brand header + top concept tab bar
    │   │   └── ConceptShell.tsx# Sticky section index rail + main reading column
    │   └── ui/
    │       ├── SectionBlock.tsx# Standardized numbered section wrapper
    │       ├── InteractiveFrame.tsx # Framed Swiss lab container for visuals
    │       └── Callout.tsx     # Mental model / formula / warning callouts
    └── concepts/
        ├── types.ts            # ConceptDefinition & ConceptSection interfaces
        ├── registry.ts         # Central list of all registered concept tabs
        └── rag/                # Self-contained RAG concept module
            ├── index.ts        # Exports ragConcept: ConceptDefinition
            ├── RagConcept.tsx  # Ordered progression of RAG sections
            ├── data/           # Realistic sample docs, queries, vector points
            ├── engine/         # Pure TS: chunker, cosine math, BM25, RRF, reranker
            └── visuals/        # Focused interactive visual components (1 per section)
```

---

## 3. How to Add a New Concept Tab

1. Create `src/concepts/<id>/` with `index.ts`, `<Name>Concept.tsx`, `data/`, `engine/`, and `visuals/`.
2. Export a `ConceptDefinition` object from `src/concepts/<id>/index.ts` specifying `id`, `number`, `label`, `tagline`, `status`, `sections`, and `Component`.
3. Register it in `src/concepts/registry.ts`. The top tab bar, URL hash syncing, and sticky section index rail update automatically.

---

## 4. Code Standards

- **TypeScript**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Avoid `any`; define explicit interfaces in `types.ts` or local engine modules.
- **Components**:
  - Functional components only, named exports preferred.
  - Keep components focused (aim for < 220 lines per file). Extract pure calculations to `engine/` and static content to `data/`.
  - All interactive controls must be keyboard-accessible and have clear labels (`aria-label` or visible `<label>`).
- **Styling**:
  - Use CSS custom properties from `src/styles/tokens.css` — never hardcode random hex colors in JSX.
  - Use `font-variant-numeric: tabular-nums` for any live scores, coordinates, percentages, or counters so numbers never jitter when updated.
- **Visualizations**:
  - Prefer crisp inline SVG + semantic HTML over heavy charting libraries.
  - Every visualization must teach a specific mechanism: changing a control should immediately show *why* the output changed (scores, highlights, math, or rank deltas).

---

## 5. Visual Design System (High-Contrast Swiss Studio)

- **Surfaces**: Stark white canvas (`#FFFFFF`), architectural paper (`#F5F5F2`), subtle structural fills (`#ECECE8`).
- **Ink**: Jet black (`#0B0B0C`) for primary text & structural rules; graphite (`#4A4A4F`) for secondary copy; muted stone (`#76767C`) for captions.
- **Accents** (used intentionally to encode meaning, never decoratively):
  - **Signal Red** (`#E02E1E`): Primary active state, query vector, errors/hallucinations.
  - **Bauhaus Cobalt** (`#1648D8`): Retrieval, vector similarity, lexical/index highlights.
  - **Signal Amber** (`#D48800`): Overlap zones, reranking, warnings/tradeoffs.
  - **Emerald** (`#0B8A55`): Grounded citations, verified facts, healthy metrics.
- **Typography**:
  - Display: `Syne` / `Bricolage Grotesque` (geometric, bold, tight tracking)
  - Body: `DM Sans` (clean Swiss grotesque, generous line-height for long-form reading)
  - Technical / Data: `IBM Plex Mono` (vectors, math, token counts, scores)

---

## 6. Verification Checklist

Before finishing any change, always run:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # vite build
```
