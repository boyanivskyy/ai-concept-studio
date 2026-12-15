import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { BpeTokenizerVisual } from './visuals/BpeTokenizerVisual';
import { DecodingSamplerVisual } from './visuals/DecodingSamplerVisual';
import { ConstrainedJsonVisual } from './visuals/ConstrainedJsonVisual';
import { TokenCostVisual } from './visuals/TokenCostVisual';

export function TokenizationConcept() {
  return (
    <article>
      {/* HERO */}
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 04 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">Tokenization, Logits &amp; Decoding</h1>
        <p className="concept-hero__lead">
          An LLM never reads letters or words — it reads integer <strong>token IDs</strong>{' '}
          and outputs a probability vector over 100,000+ candidate next tokens.
          Understanding this boundary explains the <em>“strawberry”</em> bug,
          <code>temperature</code> &amp; <code>top_p</code>, guaranteed JSON
          outputs, streaming UX, and your API bill.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Vocabulary Size</div>
            <div className="hero-stat__val">~100k–256k</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">English Rule of Thumb</div>
            <div className="hero-stat__val">1 tok ≈ 4 chars</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Core Output</div>
            <div className="hero-stat__val">Logits → Softmax</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Structured JSON</div>
            <div className="hero-stat__val">-∞ Grammar Mask</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="why-tokens"
        number="01"
        level="Foundations"
        title="Why Tokens Exist: Neither Characters Nor Whole Words"
      >
        <div className="section-block__prose">
          <p>
            Before a Transformer can run a single matrix multiplication, raw text
            must be converted into integers. Why not just map every{' '}
            <strong>character</strong> (<code>a=1, b=2...</code>) or every{' '}
            <strong>whole word</strong>?
          </p>
          <div className="swiss-table-wrap">
            <table className="swiss-table">
              <thead>
                <tr>
                  <th>Granularity</th>
                  <th>Vocab Size</th>
                  <th>Why It Fails or Wins</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Characters / Bytes</strong></td>
                  <td>~256</td>
                  <td>Sequences become 4× longer → Attention <code>O(N²)</code> explodes 16× in cost!</td>
                </tr>
                <tr>
                  <td><strong>Whole Words</strong></td>
                  <td>1,000,000+</td>
                  <td>Cannot handle typos, camelCase code, new slang, or unseen identifiers (<code>&lt;UNK&gt;</code>).</td>
                </tr>
                <tr>
                  <td><strong>Subword BPE (Modern LLMs)</strong></td>
                  <td>100k–256k</td>
                  <td><strong>Sweet spot:</strong> common words = 1 token; rare words &amp; code split cleanly into reusable pieces with zero unknown tokens.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <strong>Byte-Pair Encoding (BPE)</strong> builds this vocabulary
            automatically during training: start from raw UTF-8 bytes, repeatedly
            merge the most frequent adjacent pair (<code>t + h → th</code>,{' '}
            <code>th + e → the</code>), and stop when you hit 100k–256k tokens.
          </p>
          <p>
            Because the model only ever receives integer IDs like{' '}
            <code>[4438, 1690, 265, 1988]</code>, it has <strong>no direct
            vision of individual characters</strong> inside a token. That single
            fact explains why LLMs struggle with spelling reversals, character
            counting (<code>"strawberry"</code>), and arbitrary 7-digit
            arithmetic!
          </p>
        </div>

        <BpeTokenizerVisual />

        <QuickCheck
          conceptId="tokenization"
          id="tok-check-bpe"
          question="Why does asking an LLM 'How many r's are in strawberry?' often fail without a reasoning or code tool?"
          options={[
            'The word strawberry is banned from pre-training datasets.',
            'BPE compresses strawberry into 3 opaque subword IDs (e.g. ["str", "aw", "berry"]), so the model never sees individual characters directly.',
            'English words longer than 8 letters are truncated by the tokenizer.',
            'Temperature is too low to count past 2.',
          ]}
          correctIndex={1}
          explanation="A Transformer's input is a sequence of integer token IDs, not characters. Unless the model memorizes the spelling or spells it out token-by-token in a scratchpad, subword boundaries hide individual letters."
        />
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="logits-softmax"
        number="02"
        level="Core Mechanics"
        title="Logits, Softmax & Sampling: Temperature, Top-K and Top-P"
      >
        <div className="section-block__prose">
          <p>
            At the end of every forward pass, the Transformer does{' '}
            <strong>not</strong> output a single word. Its final linear layer
            (the <em>LM Head</em>) projects the last token’s vector into{' '}
            <code>V</code> raw, unbounded scores called <strong>logits</strong>{' '}
            — one score for every token in the entire 100k+ vocabulary.
          </p>
          <p>
            To pick the next token, the inference engine converts those logits
            into probabilities using <strong>Softmax with Temperature</strong>,
            trims the long tail of nonsense tokens with <strong>Top-K</strong>{' '}
            and <strong>Top-P (Nucleus)</strong>, and rolls a weighted die:
          </p>
        </div>

        <Callout variant="formula" label="Temperature-Scaled Softmax">
          <div className="formula-display">
            P(token_i) = exp(logit_i / T) / Σ_j exp(logit_j / T)
          </div>
          <strong>Low T (0.0–0.2):</strong> Sharpens gaps — top token dominates
          (deterministic, ideal for code, SQL, extraction).{' '}
          <strong>High T (1.0–1.5):</strong> Flattens gaps — creative tail
          tokens rise (great for brainstorming, risky for facts).
        </Callout>

        <div className="section-block__prose">
          <ul>
            <li>
              <strong>Top-K:</strong> Keep only the <code>K</code> highest-scoring
              tokens and zero out the rest. Simple, but rigid — when the model
              is 99% sure of one answer, <code>K = 40</code> still keeps 39
              nonsense tokens in play.
            </li>
            <li>
              <strong>Top-P (Nucleus Sampling):</strong> Dynamically keep the
              smallest set of top tokens whose cumulative probability reaches{' '}
              <code>P</code> (e.g., <code>0.90</code>). When the model is
              confident, the nucleus shrinks to 1–2 tokens; when the prompt is
              open-ended, it expands to 20+ tokens.
            </li>
          </ul>
        </div>

        <DecodingSamplerVisual />

        <QuickCheck
          conceptId="tokenization"
          id="tok-check-topp"
          question="Why do most production AI engineers prefer Top-P (Nucleus) over a fixed Top-K when sampling?"
          options={[
            'Top-P automatically adapts the candidate count to model confidence — keeping 1–2 tokens when sure and many tokens when creative.',
            'Top-P makes the GPU run 10× faster than Top-K.',
            'Top-K does not work with Temperature > 0.',
            'Top-P guarantees valid JSON output.',
          ]}
          correctIndex={0}
          explanation="A fixed Top-K=40 forces 39 junk tokens into the pool even when the #1 token has 98% probability. Top-P dynamically shrinks the candidate pool whenever the model is confident."
        />
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="constrained-decoding"
        number="03"
        level="Deep Dive"
        title="Constrained Decoding: How Structured JSON Works Under the Hood"
      >
        <div className="section-block__prose">
          <p>
            Early LLM apps begged in the prompt:{' '}
            <em>“Please return ONLY valid JSON, NO markdown backticks, I will
            tip you $200!”</em> — and still crashed <code>JSON.parse()</code>{' '}
            3% of the time in production.
          </p>
          <p>
            Modern APIs (<code>response_format: json_schema</code>, Gemini
            Structured Outputs, Zod schemas) solve this at the{' '}
            <strong>decoding layer</strong>, not the prompt layer:
          </p>
          <div className="code-block">{`// Inside the inference engine at every decode step:
const validMask = schemaFSM.getAllowedTokens(generatedSoFar);
for (let id = 0; id < vocabSize; id++) {
  if (!validMask[id]) logits[id] = -Infinity; // exp(-Infinity) = 0.00%
}
const nextToken = sample(softmax(logits / temperature));`}</div>
          <p>
            Your JSON Schema (or Zod type) is compiled into a deterministic{' '}
            <strong>Finite-State Machine (FSM)</strong>. Before Softmax runs on
            every single token, any vocabulary token that would violate the
            schema gets its logit overwritten with <code>-∞</code>. Invalid
            syntax, markdown fences, or out-of-enum strings become{' '}
            <strong>mathematically impossible</strong>.
          </p>
        </div>

        <Callout variant="warning" label="Schema Validity ≠ Factual Truth">
          Constrained decoding guarantees your payload matches your TypeScript
          interface <code>100%</code> of the time — it does <em>not</em>{' '}
          guarantee the values inside the fields are true! Pair strict schemas
          with RAG grounding and evals.
        </Callout>

        <ConstrainedJsonVisual />

        <QuickCheck
          conceptId="tokenization"
          id="tok-check-constrained"
          question="How does Structured Output (JSON Schema mode) guarantee an LLM will never emit ```json markdown fences around its answer?"
          options={[
            'The API secretly appends "NEVER USE BACKTICKS" in all caps to your prompt.',
            'A regex runs on the server and retries the LLM up to 5 times.',
            'The inference engine compiles the JSON schema into a grammar mask and sets logits of illegal tokens (like ```) to -∞ before Softmax.',
            'The model is re-trained on your TypeScript types before answering.',
          ]}
          correctIndex={2}
          explanation="Constrained decoding intercepts the logits right before Softmax at every token step and masks out every token that violates the grammar with -∞, so illegal characters have exact 0% probability."
        />
      </SectionBlock>

      {/* SECTION 04 */}
      <SectionBlock
        id="streaming-economics"
        number="04"
        level="Production"
        title="Streaming UX (TTFT vs. TPS) & Token Unit Economics"
      >
        <div className="section-block__prose">
          <p>
            For Frontend Engineers building AI products, two latency metrics
            matter far more than raw total response time:
          </p>
          <ul>
            <li>
              <strong>TTFT (Time To First Token):</strong> Driven by{' '}
              <em>Prefill</em> (processing your input prompt). Keep it under{' '}
              <code>~500–800ms</code> with Prompt Caching and lean prompts so
              the UI feels instant.
            </li>
            <li>
              <strong>TPS (Tokens Per Second):</strong> Driven by{' '}
              <em>Decode</em> (streaming tokens via Server-Sent Events /{' '}
              <code>ReadableStream</code>). Humans read at ~5–8 tokens/sec —
              anything above <code>25+ tok/s</code> feels effortlessly smooth!
            </li>
          </ul>
          <p>
            Finally, watch your <strong>output tokens</strong>: because decode
            is memory-bandwidth bound, output tokens typically cost{' '}
            <strong>3–5× more</strong> than input tokens — and for reasoning
            models, hidden internal thinking tokens are billed at the output
            rate. Combine <strong>Prompt Caching</strong> (up to 90% off static
            prefixes) with <strong>model routing</strong> (fast Flash/Mini tier
            for extraction, Frontier tier for hard reasoning) to cut monthly
            bills by 5–10×.
          </p>
        </div>

        <TokenCostVisual />

        <Callout variant="takeaway" label="Tokenization & Decoding — 5 Rules to Remember">
          1. <strong>Models see BPE token IDs, not characters</strong> — never
          rely on raw LLMs for exact character counting or big-integer math. 2.{' '}
          <strong>Non-Latin scripts, emojis, and verbose JSON</strong> burn 2–4×
          more tokens than plain English. 3. <strong>Use T = 0 for deterministic
          code/extraction</strong> and Top-P ≈ 0.9 for balanced chat. 4.{' '}
          <strong>Use Constrained Decoding (JSON Schema)</strong> instead of
          prompt-begging for valid JSON. 5. <strong>Optimize TTFT, cache static
          prefixes, and cap output/thinking budgets</strong> to control UX and
          unit economics.
        </Callout>
      </SectionBlock>
    </article>
  );
}
