import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { Term } from '../../components/ui/Term';
import { BuildStrategyVisual } from './visuals/BuildStrategyVisual';
import { LoraRankVisual } from './visuals/LoraRankVisual';
import { TestTimeComputeVisual } from './visuals/TestTimeComputeVisual';

export function FineTuningConcept() {
  return (
    <article>
      {/* HERO */}
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 07 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">
          Fine-Tuning, LoRA &amp; Reasoning Models
        </h1>
        <p className="concept-hero__lead">
          Every AI team eventually asks:{' '}
          <em>“Should we prompt, use RAG, or fine-tune?”</em> Understanding how
          models evolve from raw pre-training → SFT → RLHF/DPO →{' '}
          <strong>LoRA adapters</strong> and{' '}
          <strong>Test-Time Reasoning (RLVR)</strong> lets you make Staff-level
          architecture decisions without wasting months on the wrong approach.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">RAG Solves</div>
            <div className="hero-stat__val">Fresh Knowledge</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Fine-Tuning Solves</div>
            <div className="hero-stat__val">Style, Form &amp; Cost</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">LoRA Trainable</div>
            <div className="hero-stat__val">&lt; 1% of Weights</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Reasoning Models</div>
            <div className="hero-stat__val">Test-Time Compute</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="strategy-matrix"
        number="01"
        level="Foundations"
        title="Prompting vs. RAG vs. Fine-Tuning: Picking the Right Lever"
      >
        <div className="section-block__prose">
          <p>
            The most common mistake in applied AI is trying to{' '}
            <strong>fine-tune a model to memorize private company docs</strong>.
            Fine-tuning is great at teaching <strong>form, tone, strict DSL
            syntax, and high-volume distillation</strong> (shrinking a giant
            Frontier prompt into a tiny, fast 8B model). RAG is great at
            injecting <strong>changing facts with citations</strong>.
          </p>
          <p>
            Always climb the ladder in order: <strong>Prompting → RAG + Evals →
            Fine-Tuning</strong>. Never fine-tune before you have a golden eval
            dataset proving where prompting + RAG fell short.
          </p>
        </div>

        <BuildStrategyVisual />

        <QuickCheck
          conceptId="finetuning"
          id="ft-check-strategy"
          question="Your team wants an AI assistant to answer employee questions over HR policies that change every month and require per-department access permissions. Which lever fits best?"
          options={[
            'Full Fine-Tuning every morning.',
            'RAG with metadata permission filtering and citations.',
            'Increasing Temperature to 1.4.',
            'Training a new tokenizer from scratch.',
          ]}
          correctIndex={1}
          explanation="Fine-tuning bakes static patterns into weights — it cannot enforce per-user document ACLs and goes stale the moment a policy changes. RAG handles fresh, permissioned knowledge cleanly."
        />
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="post-training-lora"
        number="02"
        level="Core Mechanics"
        title="How Models Become Assistants: SFT, Preference Tuning & LoRA"
      >
        <div className="section-block__prose">
          <p>
            A freshly pre-trained LLM is just an internet autocomplete engine —
            ask it <em>“How do I center a div?”</em> and it might continue with
            another forum question. Three post-training stages turn it into a
            reliable engineer:
          </p>
          <div className="swiss-table-wrap">
            <table className="swiss-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Training Signal</th>
                  <th>What It Teaches</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>1. Pre-Training</strong></td>
                  <td>Next-token prediction on trillions of tokens</td>
                  <td>World knowledge, syntax, coding, reasoning primitives</td>
                </tr>
                <tr>
                  <td><strong>2. SFT (Supervised FT)</strong></td>
                  <td>Curated <code>(prompt → ideal answer)</code> pairs</td>
                  <td>Chat format, tool calling, following instructions</td>
                </tr>
                <tr>
                  <td><strong>3. RLHF / DPO</strong></td>
                  <td>Pairs of <code>chosen</code> vs <code>rejected</code> answers</td>
                  <td>Helpfulness, safety, calibration, avoiding sycophancy</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Updating all 14 billion weights during Full Fine-Tuning requires
            ~228 GB of GPU VRAM (multiple H100s!).{' '}
            <Term id="lora">LoRA</Term> solves this by freezing the base weights
            and training two tiny low-rank adapter matrices{' '}
            <code>A × B</code>. Combine that with 4-bit quantized base weights (
            <strong>QLoRA</strong>) and you can fine-tune a 14B model on a
            single 24 GB GPU — then merge the adapter back into the weights for{' '}
            <strong>zero extra inference latency</strong>!
          </p>
        </div>

        <LoraRankVisual />

        <QuickCheck
          conceptId="finetuning"
          id="ft-check-lora"
          question="Why does a LoRA adapter add ZERO extra latency at inference time once merged into the base model?"
          options={[
            'LoRA deletes half the Transformer layers.',
            'Because W_merged = W_base + (A · B) is pure matrix addition — the merged matrix has the exact same shape as the original weights.',
            'LoRA runs inside the browser instead of the GPU.',
            'LoRA skips Attention and only runs the tokenizer.',
          ]}
          correctIndex={1}
          explanation="During training you only update the tiny A and B matrices. Before deploying, you compute W + A·B once, yielding a standard weight matrix with identical inference speed."
        />
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="reasoning-models"
        number="03"
        level="Production"
        title="Reasoning Models & Test-Time Compute (RLVR)"
      >
        <div className="section-block__prose">
          <p>
            The biggest paradigm shift since ChatGPT is{' '}
            <strong>Test-Time Compute</strong> (models like Gemini Thinking,
            OpenAI o-series, DeepSeek-R1). Instead of only scaling pre-training
            size, these models are trained with{' '}
            <strong>Reinforcement Learning with Verifiable Rewards (RLVR)</strong>{' '}
            — rewarded whenever their final code passes unit tests or their math
            proof checks out.
          </p>
          <p>
            As a result, the model learns to spend extra{' '}
            <strong>thinking tokens</strong> before answering: decomposing
            problems, catching its own dead ends, and verifying edge cases. As
            an AI Engineer, your job is <strong>routing</strong>: allocate a
            thinking budget for hard debugging and planning, but set{' '}
            <code>thinkingBudget = 0</code> on fast UI autocomplete or simple
            classification so you don’t wreck <Term id="ttft" /> and output
            costs!
          </p>
        </div>

        <TestTimeComputeVisual />

        <QuickCheck
          conceptId="finetuning"
          id="ft-check-reasoning"
          question="When should you set a Reasoning Model's thinking budget to 0 (or route to a non-thinking Flash model)?"
          options={[
            'For complex multi-file concurrency debugging.',
            'For trivial, latency-sensitive tasks like sentiment labeling, simple extraction, or UI autocomplete where extra thinking tokens only add cost and delay.',
            'Whenever the user asks a math question.',
            'Never — maximum thinking tokens is always better for every request.',
          ]}
          correctIndex={1}
          explanation="Thinking tokens are billed as output tokens and directly delay the first visible answer. Route trivial tasks to zero-thinking fast models and save test-time compute for genuinely hard problems."
        />

        <Callout variant="takeaway" label="Fine-Tuning & Reasoning — 5 Production Rules">
          1. <strong>Climb the ladder:</strong> Prompting → RAG + Evals →
          Fine-Tuning. 2. <strong>Use RAG for facts, Fine-Tuning for form &amp;
          distillation</strong>. 3. <strong>Use LoRA / QLoRA</strong> to cut
          fine-tuning VRAM by &gt;90% with zero merged inference overhead. 4.{' '}
          <strong>Data quality beats data volume</strong> — 500 clean, diverse
          examples beat 50,000 noisy logs. 5. <strong>Route thinking budgets</strong>{' '}
          so hard problems get test-time compute while trivial UI calls stay
          instant.
        </Callout>
      </SectionBlock>
    </article>
  );
}
