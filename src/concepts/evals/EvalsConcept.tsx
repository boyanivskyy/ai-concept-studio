import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { PromptDiffEvalVisual } from './visuals/PromptDiffEvalVisual';
import { LlmJudgeVisual } from './visuals/LlmJudgeVisual';
import { TraceWaterfallVisual } from './visuals/TraceWaterfallVisual';
import { PassAtKVisual } from './visuals/PassAtKVisual';

export function EvalsConcept() {
  return (
    <article>
      {/* HERO */}
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 05 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">Evals &amp; Observability</h1>
        <p className="concept-hero__lead">
          In frontend engineering, Jest and Playwright tell you immediately if a
          refactor broke checkout. In AI engineering, outputs are probabilistic —
          so a one-line prompt edit can fix 1 bug and silently break 15% of edge
          cases. <strong>Evals and Distributed Tracing</strong> are how you ship
          AI features with engineering confidence instead of vibes.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Layer 1 Checks</div>
            <div className="hero-stat__val">Code &amp; Schemas</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Layer 2 Checks</div>
            <div className="hero-stat__val">Binary LLM Judge</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Reliability Metric</div>
            <div className="hero-stat__val">pass@k vs pass^k</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Observability</div>
            <div className="hero-stat__val">Span Waterfalls</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="why-evals"
        number="01"
        level="Foundations"
        title="Why Vibe-Checking Fails: Golden Datasets & CI Regression Gates"
      >
        <div className="section-block__prose">
          <p>
            Every team starts the same way: you tweak a system prompt, test it
            on 3 happy-path examples in a playground, say <em>“looks great!”</em>,
            and ship. Two days later, users report that the bot started
            hallucinating refund dates whenever a document is missing.
          </p>
          <p>
            The antidote is a <strong>Golden Eval Dataset</strong>: 30 to 200
            real user inputs (starting from production logs and bug reports)
            paired with explicit pass criteria. Every time you change a prompt,
            swap models (e.g., Pro → Flash), or adjust chunking, CI runs the
            suite and blocks any PR that introduces regressions.
          </p>
        </div>

        <PromptDiffEvalVisual />

        <QuickCheck
          conceptId="evals"
          id="evals-check-golden"
          question="What is the highest-leverage source for your first 50 Golden Eval test cases?"
          options={[
            'Asking an LLM to invent 50 generic trivia questions.',
            'Real user queries, tricky edge cases, and actual production failures/bug reports from your app.',
            'Public academic benchmarks like MMLU.',
            'Only happy-path examples that already pass 100%.',
          ]}
          correctIndex={1}
          explanation="Public benchmarks measure general intelligence, not your product. Real user queries and past production failures expose the exact domain edge cases that actually matter to your users."
        />
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="eval-pyramid"
        number="02"
        level="Core Mechanics"
        title="The Eval Pyramid: Deterministic Code Checks + Binary LLM-as-a-Judge"
      >
        <div className="section-block__prose">
          <p>
            Never use an expensive LLM to check something a 3-line TypeScript
            function can verify for free. Production eval suites stack two
            layers:
          </p>
          <div className="swiss-table-wrap">
            <table className="swiss-table">
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Cost &amp; Speed</th>
                  <th>What It Verifies</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Deterministic Code</strong></td>
                  <td>$0 · &lt;1ms</td>
                  <td>Zod/JSON schema validity, regex citations <code>[1]</code>, latency &lt; 2s, no leaked secrets, exact tool name called.</td>
                </tr>
                <tr>
                  <td><strong>2. LLM-as-a-Judge</strong></td>
                  <td>Low · ~400ms</td>
                  <td>Faithfulness to retrieved chunks, tone, completeness, refusal quality — graded via a <strong>strict binary Pass/Fail rubric</strong>.</td>
                </tr>
                <tr>
                  <td><strong>3. Human Calibration</strong></td>
                  <td>Weekly review</td>
                  <td>Domain experts spot-check 30–50 traces to align the LLM judge against real human judgment.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <strong>Critical trap with LLM Judges:</strong> Avoid vague{' '}
            <em>“Rate this answer from 1 to 5”</em> prompts! Models exhibit{' '}
            <strong>verbosity bias</strong> (longer = higher score) and{' '}
            <strong>politeness bias</strong> (friendly hallucinations score
            4/5). Instead, ask concrete <strong>binary Pass/Fail</strong>{' '}
            questions with explicit failure conditions and require a short
            chain-of-thought justification before the verdict.
          </p>
        </div>

        <LlmJudgeVisual />

        <QuickCheck
          conceptId="evals"
          id="evals-check-judge"
          question="Why do experienced AI engineers prefer strict Binary (Pass/Fail) rubrics over 1–5 Likert scales for LLM-as-a-Judge?"
          options={[
            'LLMs cannot output numbers between 1 and 5.',
            'Unanchored 1–5 scales suffer from verbosity/politeness bias and noisy 3-vs-4 drift, while binary criteria force crisp, actionable engineering verdicts.',
            'Binary rubrics skip the need for human spot-checks.',
            '1–5 scales cost 10× more tokens.',
          ]}
          correctIndex={1}
          explanation="Knowing a prompt moved from 3.7 to 3.9 tells you almost nothing. Knowing 'Faithfulness Pass Rate jumped from 78% to 96%' is immediately actionable and far easier to align with human reviewers."
        />
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="observability"
        number="03"
        level="Deep Dive"
        title="LLM Observability: Span Waterfalls, Prompts & Latency Debugging"
      >
        <div className="section-block__prose">
          <p>
            When a user complains <em>“the AI feels slow”</em> or{' '}
            <em>“it gave a weird answer yesterday”</em>, standard HTTP logs
            (<code>POST /api/chat 200 3420ms</code>) are useless. You need{' '}
            <strong>structured AI traces</strong> (OpenTelemetry / Langfuse /
            LangSmith) that record every child span: exact retrieved chunks,
            rendered prompt, model version, token counts, cache hit status, tool
            calls, and latency breakdown.
          </p>
        </div>

        <TraceWaterfallVisual />

        <QuickCheck
          conceptId="evals"
          id="evals-check-trace"
          question="A user sees a 2.1-second blank spinner before the first word appears, after which text streams smoothly. Which span is the root cause?"
          options={[
            'LLM Decode TPS (tokens per second).',
            'The pre-first-token critical path: Retrieval + Reranking + LLM Prefill (TTFT).',
            'Browser CSS font loading.',
            'Output token pricing.',
          ]}
          correctIndex={1}
          explanation="Blank spinner time equals Time To First Token (TTFT) — the sum of everything that runs before token #1 arrives (embedding, search, reranking, and LLM Prefill)."
        />
      </SectionBlock>

      {/* SECTION 04 */}
      <SectionBlock
        id="pass-at-k"
        number="04"
        level="Production"
        title="Measuring Consistency: pass@k vs. pass^k"
      >
        <div className="section-block__prose">
          <p>
            Because LLMs are stochastic, running a task once is noisy. Two
            complementary metrics capture very different realities:
          </p>
          <ul>
            <li>
              <strong><code>pass@k</code> (Capability):</strong> Probability
              that <em>at least 1</em> of <code>k</code> attempts succeeds.
              Great when you have an automated verifier (like a test suite or
              compiler) that picks the winning attempt.
            </li>
            <li>
              <strong><code>pass^k</code> (Consistency):</strong> Probability
              that <em>all</em> <code>k</code> runs succeed. This is what real
              users experience in production when there is no retry loop!
            </li>
          </ul>
        </div>

        <PassAtKVisual />

        <Callout variant="takeaway" label="Evals & Observability — 5 Production Rules">
          1. <strong>Start with 30–50 real user queries</strong>, not synthetic
          trivia. 2. <strong>Run free deterministic checks first</strong>{' '}
          (schemas, citations, latency) before calling an LLM judge. 3.{' '}
          <strong>Use binary Pass/Fail rubrics</strong>, never vague 1–5
          ratings. 4. <strong>Trace every span</strong> (retrieval, rerank,
          prefill, decode) to attack real TTFT bottlenecks. 5.{' '}
          <strong>Measure <code>pass^k</code> consistency</strong> alongside{' '}
          <code>pass@k</code> capability before shipping.
        </Callout>
      </SectionBlock>
    </article>
  );
}
