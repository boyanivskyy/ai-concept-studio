import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';
import {
  getConceptProgress,
  getLastConceptId,
} from '../../utils/readingProgress';
import {
  getConceptMastery,
  getSolvedCheckCount,
  MASTERY_EVENT,
} from '../../utils/masteryProgress';
import { LEARNING_TRACKS } from '../../data/pipelineScenarios';
import { EndToEndSandbox } from './EndToEndSandbox';

interface VisualAtlasHomeProps {
  concepts: ConceptDefinition[];
  onSelectConcept: (id: string) => void;
  onOpenIncidents: () => void;
}

const DEPENDENCIES: Record<string, string[]> = {
  tokenization: ['attention', 'rag', 'streaming', 'finetuning', 'inference'],
  attention: ['tokenization', 'rag', 'agents', 'finetuning', 'inference'],
  finetuning: ['tokenization', 'attention', 'evals', 'inference'],
  inference: ['attention', 'tokenization', 'finetuning', 'streaming'],
  rag: ['tokenization', 'attention', 'evals', 'agents', 'mcp'],
  evals: ['rag', 'agents', 'streaming', 'finetuning'],
  agents: ['rag', 'attention', 'evals', 'streaming', 'mcp'],
  mcp: ['agents', 'rag', 'streaming', 'evals'],
  streaming: ['tokenization', 'agents', 'evals', 'inference'],
};

const ATLAS_LAYERS: Array<{
  id: string;
  label: string;
  desc: string;
  ids: string[];
}> = [
  {
    id: 'product',
    label: 'Layer 3 · Product, Tools & Autonomy',
    desc: 'Where users feel intelligence: agent loops, MCP tools & streamed React UI',
    ids: ['agents', 'mcp', 'streaming'],
  },
  {
    id: 'knowledge',
    label: 'Layer 2 · Grounding & Verification',
    desc: 'Private data retrieval and CI regression tests that make AI reliable',
    ids: ['rag', 'evals'],
  },
  {
    id: 'core',
    label: 'Layer 1 · Model Core, Adaptation & Hardware',
    desc: 'Tokens, self-attention, LoRA adapters, 4-bit quantization & browser WebGPU',
    ids: ['tokenization', 'attention', 'finetuning', 'inference'],
  },
];

export function VisualAtlasHome({
  concepts,
  onSelectConcept,
  onOpenIncidents,
}: VisualAtlasHomeProps) {
  const [selectedTrackId, setSelectedTrackId] = useState(LEARNING_TRACKS[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setTick((t) => t + 1);
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, []);

  const conceptMap = Object.fromEntries(concepts.map((c) => [c.id, c]));
  const activeTrack =
    LEARNING_TRACKS.find((t) => t.id === selectedTrackId) ?? LEARNING_TRACKS[0];

  // Aggregate mastery stats across all concepts
  let totalMastery = 0;
  let solvedMastery = 0;
  for (const c of concepts) {
    totalMastery += (c.totalMissions ?? 0) + (c.totalChecks ?? 0);
    const m = getConceptMastery(c.id);
    solvedMastery += m.completedMissions.length + getSolvedCheckCount(m);
  }
  const overallPct =
    totalMastery > 0 ? Math.round((solvedMastery / totalMastery) * 100) : 0;

  // Resume card data if user has prior progress
  const lastId = getLastConceptId();
  const resumeConcept = lastId ? conceptMap[lastId] : null;
  const resumeProgress = resumeConcept
    ? getConceptProgress(resumeConcept.id)
    : null;
  const resumeSection = resumeProgress
    ? resumeConcept?.sections.find((s) => s.id === resumeProgress.sectionId)
    : null;

  const connectedToHover = hoveredId ? new Set(DEPENDENCIES[hoveredId] ?? []) : null;

  return (
    <main className="atlas-page">
      {/* HERO */}
      <section className="atlas-hero drafting-surface">
        <div className="atlas-hero__inner">
          <div className="atlas-hero__kicker mono">
            <Compass size={13} aria-hidden="true" />
            <span>INTERACTIVE AI ENGINEERING ATLAS · {concepts.length} VISUAL MONOGRAPHS</span>
          </div>

          <h1 className="atlas-hero__title">
            Understand Modern AI by{' '}
            <span className="atlas-hero__accent">Seeing It Run.</span>
          </h1>

          <p className="atlas-hero__lead">
            First-principles visual guides and hands-on simulations for
            engineers — from BPE tokens and Self-Attention to Hybrid RAG, AI
            Agents, Evals, Streaming UI, and LoRA. Zero API keys, 100% live in
            your browser.
          </p>

          <div className="atlas-hero__actions">
            {resumeConcept ? (
              <button
                type="button"
                className="btn btn--blue atlas-cta"
                onClick={() => onSelectConcept(resumeConcept.id)}
              >
                <Play size={14} />
                <span>
                  Continue {resumeConcept.number} {resumeConcept.label}
                  {resumeSection ? ` · ${resumeSection.shortTitle}` : ''}
                </span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--blue atlas-cta"
                onClick={() => onSelectConcept(concepts[0].id)}
              >
                <Play size={14} />
                <span>Start with 01 {concepts[0].label}</span>
                <ArrowRight size={14} />
              </button>
            )}

            <a href="#live-sandbox" className="btn atlas-cta">
              <Sparkles size={14} />
              <span>Run End-to-End AI Sandbox</span>
            </a>

            <button
              type="button"
              className="btn atlas-cta"
              onClick={onOpenIncidents}
            >
              <Wrench size={14} />
              <span>Debug 4 Production Incidents</span>
            </button>
          </div>

          {/* Studio Metrics Strip */}
          <div className="atlas-stats">
            <div className="atlas-stat">
              <span className="atlas-stat__label mono">Interactive Labs</span>
              <span className="atlas-stat__val mono">36+ Live Sims</span>
            </div>
            <div className="atlas-stat">
              <span className="atlas-stat__label mono">Your Mastery</span>
              <span
                className="atlas-stat__val mono"
                style={{
                  color:
                    overallPct >= 80
                      ? 'var(--accent-green)'
                      : 'var(--ink-primary)',
                }}
              >
                {solvedMastery}/{totalMastery} ({overallPct}%)
              </span>
            </div>
            <div className="atlas-stat">
              <span className="atlas-stat__label mono">Cheat Sheets</span>
              <span className="atlas-stat__val mono">{concepts.length} Printable PDFs</span>
            </div>
            <div className="atlas-stat">
              <span className="atlas-stat__label mono">Capstone</span>
              <span className="atlas-stat__val mono">4 Incident Debuggers</span>
            </div>
          </div>
        </div>
      </section>

      <div className="atlas-container">
        {/* INTERACTIVE CONNECTED STACK */}
        <section className="atlas-section" aria-label="Interactive AI Stack Map">
          <div className="atlas-section__head">
            <div>
              <div className="atlas-kicker mono">ARCHITECTURAL MAP</div>
              <h2 className="atlas-section__title">
                How the Modern AI Stack Connects
              </h2>
              <p className="atlas-section__desc">
                Hover any block to illuminate which concepts directly connect to
                it in production. Click any block to open its interactive guide.
              </p>
            </div>
            {hoveredId && conceptMap[hoveredId] && (
              <div className="atlas-hover-pill mono">
                <strong>
                  {conceptMap[hoveredId].number} {conceptMap[hoveredId].label}
                </strong>{' '}
                connects to {DEPENDENCIES[hoveredId]?.length ?? 0} other layers
              </div>
            )}
          </div>

          <div className="atlas-stack">
            {ATLAS_LAYERS.map((layer) => (
              <div key={layer.id} className="atlas-layer">
                <div className="atlas-layer__meta">
                  <div className="atlas-layer__label mono">{layer.label}</div>
                  <div className="atlas-layer__desc">{layer.desc}</div>
                </div>

                <div className="atlas-layer__grid">
                  {layer.ids
                    .map((id) => conceptMap[id])
                    .filter((c): c is ConceptDefinition => Boolean(c))
                    .map((c) => {
                      const isHovered = hoveredId === c.id;
                      const isConnected = connectedToHover?.has(c.id) ?? false;
                      const isDimmed =
                        Boolean(hoveredId) && !isHovered && !isConnected;

                      const m = getConceptMastery(c.id);
                      const totalM =
                        (c.totalMissions ?? 0) + (c.totalChecks ?? 0);
                      const solvedM =
                        m.completedMissions.length + getSolvedCheckCount(m);
                      const progress = getConceptProgress(c.id);
                      const readPct =
                        c.sections.length > 0
                          ? Math.round(
                              ((progress?.visitedSections.length ?? 0) /
                                c.sections.length) *
                                100
                            )
                          : 0;

                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`atlas-node ${
                            isHovered
                              ? 'atlas-node--hovered'
                              : isConnected
                              ? 'atlas-node--connected'
                              : isDimmed
                              ? 'atlas-node--dimmed'
                              : ''
                          }`}
                          onMouseEnter={() => setHoveredId(c.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onFocus={() => setHoveredId(c.id)}
                          onBlur={() => setHoveredId(null)}
                          onClick={() => onSelectConcept(c.id)}
                        >
                          <div className="atlas-node__top mono">
                            <span className="atlas-node__num">{c.number}</span>
                            <span className="atlas-node__time">
                              <Clock size={11} aria-hidden="true" />{' '}
                              {c.estimatedMinutes ?? 12}m
                            </span>
                          </div>
                          <div className="atlas-node__title">{c.label}</div>
                          <div className="atlas-node__tag">{c.tagline}</div>
                          <div className="atlas-node__foot mono">
                            <span>
                              {solvedM}/{totalM} solved
                            </span>
                            <span>{readPct}% read</span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CURATED LEARNING TRACKS */}
        <section className="atlas-section" aria-label="Curated Learning Tracks">
          <div className="atlas-section__head">
            <div>
              <div className="atlas-kicker mono">GUIDED PATHS</div>
              <h2 className="atlas-section__title">Pick Your Learning Track</h2>
              <p className="atlas-section__desc">
                Not sure where to start? Choose a track tailored to your goal
                and follow the numbered sequence.
              </p>
            </div>
          </div>

          <div className="track-tabs">
            {LEARNING_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                className={`track-tab ${
                  track.id === activeTrack.id ? 'track-tab--active' : ''
                }`}
                onClick={() => setSelectedTrackId(track.id)}
              >
                <span className="track-tab__title">{track.title}</span>
                <span className="track-tab__meta mono">{track.duration}</span>
              </button>
            ))}
          </div>

          <div className="track-panel">
            <div className="track-panel__intro">
              <BookOpen size={15} aria-hidden="true" />
              <span>{activeTrack.audience}</span>
            </div>

            <div className="track-steps">
              {activeTrack.conceptIds
                .map((id) => conceptMap[id])
                .filter((c): c is ConceptDefinition => Boolean(c))
                .map((c, idx) => {
                  const m = getConceptMastery(c.id);
                  const totalM = (c.totalMissions ?? 0) + (c.totalChecks ?? 0);
                  const solvedM =
                    m.completedMissions.length + getSolvedCheckCount(m);
                  const mastered = totalM > 0 && solvedM >= totalM;

                  return (
                    <button
                      key={c.id}
                      type="button"
                      className="track-step-card"
                      onClick={() => onSelectConcept(c.id)}
                    >
                      <span className="track-step-card__order mono">
                        Step {idx + 1}
                      </span>
                      <div className="track-step-card__main">
                        <div className="track-step-card__title">
                          <span className="mono" style={{ color: 'var(--accent-red)' }}>
                            {c.number}
                          </span>{' '}
                          {c.label}
                        </div>
                        <div className="track-step-card__desc">{c.tagline}</div>
                      </div>
                      <div className="track-step-card__right mono">
                        {mastered ? (
                          <span style={{ color: 'var(--accent-green)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <CheckCircle2 size={13} /> Mastered
                          </span>
                        ) : (
                          <span>
                            {solvedM}/{totalM} · {c.estimatedMinutes ?? 12}m
                          </span>
                        )}
                        <ArrowRight size={14} />
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </section>

        {/* FLAGSHIP LIVE END-TO-END SANDBOX */}
        <div id="live-sandbox">
          <EndToEndSandbox onOpenConcept={onSelectConcept} />
        </div>
      </div>
    </main>
  );
}
