import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { PronounAttentionVisual } from './visuals/PronounAttentionVisual';
import { QkvMatchVisual } from './visuals/QkvMatchVisual';
import { ScaledSoftmaxVisual } from './visuals/ScaledSoftmaxVisual';
import { MultiHeadVisual } from './visuals/MultiHeadVisual';
import { CausalMaskVisual } from './visuals/CausalMaskVisual';
import { KvCacheCostVisual } from './visuals/KvCacheCostVisual';

export function AttentionConcept() {
  return (
    <article>
      <header className="concept-hero">
        <div className="concept-hero__meta">
          <span className="pill pill--red">Concept 02</span>
          <span className="pill">6 Interactive Labs</span>
          <span className="pill">Foundations -&gt; Production</span>
        </div>
        <h1 className="concept-hero__title">
          Self-Attention &amp; Transformers
        </h1>
        <p className="concept-hero__lead">
          The single mechanism that unlocked modern AI: how every word in a
          sequence dynamically looks at every other word to build context —
          from intuitive pronoun spotlights to Q/K/V matrix math, Transformer
          blocks, causal masking, and KV caching.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Core Equation</div>
            <div className="hero-stat__value">softmax(QKᵀ / √d_k) V</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Breakthrough</div>
            <div className="hero-stat__value">Direct O(1) word-to-word paths</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Complexity</div>
            <div className="hero-stat__value">O(N²) prefill · O(N) cached decode</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Production Keys</div>
            <div className="hero-stat__value">RoPE · GQA · KV Cache · Flash</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="why-attention"
        number="01"
        level="Foundations"
        title="Why Attention Exists: Context Changes Meaning"
      >
        <div className="section-block__prose">
          <p>
            To understand why <strong>Attention</strong> changed AI forever,
            first look at the two problems earlier NLP models couldn’t solve:
          </p>
          <p>
            <strong>Problem 1 — Words don’t have fixed meanings.</strong> Early
            embedding models (like Word2Vec) gave every word a single static
            vector. That means <em>“bank”</em> had the exact same numbers in{' '}
            <em>“river bank”</em> and <em>“bank account”</em>. Even worse,
            pronouns like <em>“it”</em> or <em>“she”</em> carry almost zero
            meaning on their own — you only know what <em>“it”</em> means by
            connecting it to another word 10 or 100 tokens away.
          </p>
          <p>
            <strong>Problem 2 — Sequential bottlenecks (RNNs &amp; LSTMs).</strong>{' '}
            Before 2017, Recurrent Neural Networks read sentences strictly one
            word at a time, left to right, compressing the entire sentence so
            far into one fixed-size “hidden state” vector. Two bad things
            happened: (1) by word 80, details from word 4 were washed out
            (vanishing gradients), and (2) you couldn’t parallelize training
            across words on a GPU because word 50 had to wait for word 49.
          </p>
          <p>
            <strong>The Attention Breakthrough (2017):</strong> In{' '}
            <em>“Attention Is All You Need”</em>, the Transformer architecture
            deleted recurrence completely. Instead of passing messages down a
            telephone chain, <strong>every token connects directly to every
            other token in a single step</strong> and computes a dynamic
            relevance weight (0% to 100%) for each one.
          </p>

          <div className="swiss-table-wrap">
            <table className="swiss-table">
              <thead>
                <tr>
                  <th>Architecture</th>
                  <th>Context-Aware?</th>
                  <th>Distance Between Words</th>
                  <th>GPU Parallel Training</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Static Embeddings</strong> (Word2Vec)</td>
                  <td>No — 1 frozen vector per word</td>
                  <td>None</td>
                  <td>Fast, but blind to context</td>
                </tr>
                <tr>
                  <td><strong>RNN / LSTM</strong> (Pre-2017)</td>
                  <td>Yes, but forgets long range</td>
                  <td><code>O(N)</code> sequential hops</td>
                  <td>Poor — must process token by token</td>
                </tr>
                <tr>
                  <td><strong>Self-Attention</strong> (Transformers)</td>
                  <td>Yes — dynamic per sentence</td>
                  <td><code>O(1)</code> direct wire</td>
                  <td>Massive — all tokens at once</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <Callout variant="mental" label="One-Sentence Mental Model">
          <strong>Self-Attention = Dynamic Contextual Blending.</strong> Every
          token looks across the whole sentence, asks{' '}
          <em>“Which other words matter most to define my meaning right now?”</em>,
          and updates its own vector by blending information from those words.
        </Callout>

        <PronounAttentionVisual />

        <div className="section-block__prose" style={{ marginTop: '1.25rem' }}>
          <p>
            Notice what happened in Lab 01 when you switched from{' '}
            <em>“too tired”</em> to <em>“too wide”</em>: the spelling of{' '}
            <code>it</code> never changed, and its position in the sentence
            never changed — yet its attention weights flipped from{' '}
            <strong>56% animal</strong> to <strong>54% street</strong>. After
            one layer of self-attention, the internal vector for <code>it</code>{' '}
            literally absorbs features of <code>animal</code> or{' '}
            <code>street</code>.
          </p>
        </div>
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="qkv"
        number="02"
        level="Foundations"
        title="Query, Key, Value: The Soft Dictionary Lookup"
      >
        <div className="section-block__prose">
          <p>
            How does a token mathematically decide <em>who</em> to pay attention
            to and <em>what</em> information to pull from them? Attention uses
            three learned projections — <strong>Query (Q)</strong>,{' '}
            <strong>Key (K)</strong>, and <strong>Value (V)</strong>.
          </p>
          <p>
            Imagine searching a library (or a Python dictionary):
          </p>
          <ul>
            <li>
              <strong>Query (Q) — “What am I looking for?”</strong> A verb like{' '}
              <em>“chased”</em> emits a query vector searching for an animate
              subject doing the action.
            </li>
            <li>
              <strong>Key (K) — “What label do I advertise?”</strong> Every
              token publishes a key vector describing its role (e.g.,{' '}
              <em>“dog”</em> advertises: animate noun, singular).
            </li>
            <li>
              <strong>Value (V) — “What content do I hand over if matched?”</strong>{' '}
              Once a Query matches a Key, the token shares its Value vector —
              the actual semantic features to blend into the output.
            </li>
          </ul>

          <h3>Why three separate matrices instead of just comparing embeddings?</h3>
          <p>
            This is the #1 question learners ask. If you simply took the dot
            product of raw token embeddings (<code>x_i · x_j</code>), a word
            would always match <em>itself</em> strongest and could only match
            synonyms. By multiplying each token embedding <code>x</code> by
            three separate learned weight matrices:
          </p>
          <div className="code-block">{`q_i = x_i · W_Q   // What token i is searching for
k_j = x_j · W_K   // How token j can be found by others
v_j = x_j · W_V   // What token j contributes when attended to`}</div>
          <p>
            the model learns <strong>asymmetric relationships</strong>: a verb’s{' '}
            <code>Q</code> can land right on top of a noun’s <code>K</code>,
            even though verbs and nouns live in totally different regions of raw
            embedding space!
          </p>

          <h3>The 4 Steps of One Attention Lookup</h3>
          <ol>
            <li>
              <strong>Project:</strong> Compute <code>Q</code>, <code>K</code>,
              and <code>V</code> for every token.
            </li>
            <li>
              <strong>Score:</strong> Take the dot product <code>Q · K_j</code>{' '}
              between the current token’s Query and every token’s Key. Higher
              dot product = stronger match.
            </li>
            <li>
              <strong>Normalize (Softmax):</strong> Convert raw scores into
              positive percentages summing to <code>100%</code>.
            </li>
            <li>
              <strong>Blend:</strong> Multiply each token’s percentage by its{' '}
              <code>V_j</code> and sum them up: <code>out = Σ w_j · V_j</code>.
            </li>
          </ol>
        </div>

        <QkvMatchVisual />
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="scaled-softmax"
        number="03"
        level="Core Mechanics"
        title="Scaled Dot-Product Attention & Why √d_k Matters"
      >
        <div className="section-block__prose">
          <p>
            Instead of running that 4-step lookup one word at a time in a loop,
            GPUs stack all <code>N</code> tokens into matrices{' '}
            <code>Q, K, V ∈ ℝ^(N × d_k)</code> and compute all pairwise matches
            in one matrix multiplication:
          </p>
        </div>

        <Callout variant="formula" label="Scaled Dot-Product Attention">
          <div className="formula-display">
            Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k ) · V
          </div>
          Here <code>Q · Kᵀ</code> produces an <code>N × N</code> matrix of
          every token’s raw similarity score against every other token. Dividing
          by <code>√d_k</code> stabilizes the numbers before Softmax, and
          multiplying by <code>V</code> produces the new contextualized vectors.
        </Callout>

        <div className="section-block__prose">
          <h3>Why does dividing by √d_k matter so much?</h3>
          <p>
            Suppose each coordinate of <code>q</code> and <code>k</code> has
            mean <code>0</code> and variance <code>1</code>. When you compute a
            dot product across <code>d_k</code> dimensions, you are summing{' '}
            <code>d_k</code> independent products — so the variance of the sum
            grows linearly to <code>d_k</code> (and its standard deviation grows
            to <code>√d_k</code>).
          </p>
          <p>
            When <code>d_k = 128</code> or <code>512</code>, raw dot products
            swing wildly (e.g., <code>+18.4</code> vs <code>+11.2</code>).
            Because Softmax exponentiates every score (<code>e^x</code>), a gap
            of 7 becomes <code>e^7 ≈ 1,096×</code>! Softmax collapses into an
            extreme one-hot spike <code>[0.999, 0.001, 0.000]</code> where the
            derivative is practically zero — meaning gradients vanish and the
            model stops learning. Dividing by <code>√d_k</code> brings variance
            back to <code>1.0</code> regardless of dimension size.
          </p>
          <p>
            <strong>Bonus distinction — Self-Attention vs. Cross-Attention:</strong>{' '}
            In <em>Self-Attention</em>, <code>Q</code>, <code>K</code>, and{' '}
            <code>V</code> all come from the same sequence. In{' '}
            <em>Cross-Attention</em> (used in encoder-decoder translation or
            vision-language models), <code>Q</code> comes from the text decoder
            while <code>K</code> and <code>V</code> come from the source
            sentence or image patches.
          </p>
        </div>

        <ScaledSoftmaxVisual />

        <QuickCheck
          conceptId="attention"
          id="attn-check-scale"
          question="What breaks during training if you omit dividing by √d_k before Softmax when d_k is large (e.g. 128 or 512)?"
          options={[
            'The attention matrix becomes rectangular instead of square.',
            'Dot-product variance grows with d_k, pushing Softmax into near one-hot saturation where gradients vanish.',
            'Tokens can no longer attend to themselves.',
            'The KV Cache doubles in size.',
          ]}
          correctIndex={1}
          explanation="Summing d_k independent products scales variance by d_k. Huge raw logits make exp(x) explode for the largest entry, collapsing Softmax to [0.999, 0.001, ...] where derivatives are nearly zero."
        />
      </SectionBlock>

      {/* SECTION 04 */}
      <SectionBlock
        id="multi-head"
        number="04"
        level="Core Mechanics"
        title="Multi-Head Attention & The Full Transformer Block"
      >
        <div className="section-block__prose">
          <p>
            A single attention matrix can only highlight one kind of
            relationship per token. Yet when you read{' '}
            <em>“The engineer fixed the bug she found”</em>, your brain tracks
            several completely different links at the same time:
          </p>
          <ul>
            <li>
              <strong>Coreference:</strong> <em>“she”</em> points back to{' '}
              <em>“engineer”</em>.
            </li>
            <li>
              <strong>Syntax / Grammar:</strong> <em>“fixed”</em> connects its
              subject (<em>“engineer”</em>) and object (<em>“bug”</em>).
            </li>
            <li>
              <strong>Local Phrase Grouping:</strong> <em>“The”</em> binds to{' '}
              <em>“engineer”</em>; <em>“the”</em> binds to <em>“bug”</em>.
            </li>
          </ul>

          <h3>How Multi-Head splits the dimensions (for free!)</h3>
          <p>
            Instead of running one giant 4,096-dimensional attention operation,
            a Transformer splits the embedding into <code>h</code> smaller
            parallel heads — for example, <strong>32 heads × 128 dims each</strong>{' '}
            (<code>32 × 128 = 4,096</code>). Each head gets its own{' '}
            <code>W_Q, W_K, W_V</code> matrices, runs attention independently,
            and specializes in a different pattern. Afterward, all 32 outputs
            are concatenated back to 4,096 dims and mixed by an output matrix{' '}
            <code>W_O</code>. Total compute stays virtually identical to 1 giant
            head, while representational power skyrockets!
          </p>
        </div>

        <MultiHeadVisual />

        <div className="section-block__prose" style={{ marginTop: '1.5rem' }}>
          <h3>Where Attention Sits Inside One Transformer Layer</h3>
          <p>
            A real LLM stacks 32 to 120 identical <strong>Transformer Blocks</strong>.
            Self-Attention is only half of each block — the other half is a
            per-token <strong>Feed-Forward Network (MLP / SwiGLU)</strong>:
          </p>
          <div className="code-block">{`// One modern Pre-Norm Transformer Block:
x = x + MultiHeadAttention(RMSNorm(x))   // 1. MIX info ACROSS tokens
x = x + FeedForwardMLP(RMSNorm(x))       // 2. THINK & recall facts PER token`}</div>
          <p>
            A great mental model: <strong>Attention routes information between
            tokens</strong>, while the <strong>Feed-Forward MLP processes what
            each token now knows</strong> (and stores much of the model’s
            memorized world knowledge). The <code>x + ...</code>{' '}
            <strong>residual connection</strong> lets information flow cleanly
            from layer 1 to layer 80 without degrading.
          </p>
        </div>
      </SectionBlock>

      {/* SECTION 05 */}
      <SectionBlock
        id="causal-masking"
        number="05"
        level="Deep Dive"
        title="Causal Masking & Positional Encoding (RoPE)"
      >
        <div className="section-block__prose">
          <p>
            Look closely at the formula{' '}
            <code>softmax(QKᵀ / √d_k) V</code>. Notice something weird?{' '}
            <strong>There is no notion of word order anywhere in it!</strong>{' '}
            If you shuffle the words of <em>“dog bites man”</em> into{' '}
            <em>“man bites dog”</em>, pure self-attention computes the exact
            same set of dot products. Two mechanisms turn raw set-attention into
            a true language model:
          </p>

          <h3>1. Positional Encoding &amp; RoPE (Rotary Position Embeddings)</h3>
          <p>
            The original 2017 Transformer added fixed sine/cosine waves to each
            word’s initial embedding. Modern LLMs (Llama, Gemini, Qwen, DeepSeek)
            almost universally use <strong>RoPE</strong> instead. RoPE rotates
            2D pairs of every token’s <code>Q</code> and <code>K</code> vectors
            by an angle proportional to its position index <code>m</code>. By
            basic trigonometry, the dot product of two rotated vectors depends
            only on their <strong>relative distance</strong> <code>(m − n)</code>{' '}
            — making it far better at generalizing to long documents!
          </p>

          <h3>2. Causal Masking (How LLMs Train in Parallel Without Cheating)</h3>
          <p>
            Generative LLMs predict the next token from left to right. During
            training, we want to compute the loss for <em>every</em> position
            in a 4,096-token document in one parallel GPU pass — but token 2
            must NOT be allowed to peek at token 3, 4, or 5.
          </p>
          <p>
            The trick is elegantly simple: before Softmax, we add a triangular
            mask containing <code>0</code> on and below the diagonal and{' '}
            <code>-∞</code> above the diagonal. Since <code>e^(-∞) = 0</code>,
            future tokens receive <strong>exact 0.00% attention weight</strong>.
          </p>
        </div>

        <CausalMaskVisual />

        <QuickCheck
          conceptId="attention"
          id="attn-check-causal"
          question="Why do decoder LLMs (GPT, Gemini, Claude) apply a -∞ upper-triangular mask before Softmax during training?"
          options={[
            'To make the matrix smaller so it fits in CPU cache.',
            'To prevent each token position from peeking at future tokens while still training all N positions in parallel.',
            'Because negative infinity turns Softmax into ReLU.',
            'To remove positional information from RoPE.',
          ]}
          correctIndex={1}
          explanation="Setting upper-triangle logits to -∞ forces exp(-∞) = 0, guaranteeing token t can only attend to tokens 1..t. That lets GPUs compute next-token loss for every position in one parallel pass without cheating."
        />
      </SectionBlock>

      {/* SECTION 06 */}
      <SectionBlock
        id="kv-cache"
        number="06"
        level="Production"
        title="O(N²) Scaling, Prefill vs. Decode, KV Cache & FlashAttention"
      >
        <div className="section-block__prose">
          <p>
            Because every token attends to every previous token, the attention
            matrix has <code>N × N</code> entries. Double the prompt length and
            attention pairs quadruple (<code>O(N²)</code>). At 100,000 tokens, a
            single head’s attention matrix has <strong>10 billion entries</strong>!
          </p>

          <h3>Prefill vs. Decode: The Two Phases of LLM Inference</h3>
          <ul>
            <li>
              <strong>Phase 1 — Prefill (Reading your prompt):</strong> All
              input prompt tokens are processed in parallel in one big matrix
              multiply. This phase is <strong>compute-bound</strong> (limited by
              GPU FLOPs) and determines your <em>Time To First Token (TTFT)</em>.
            </li>
            <li>
              <strong>Phase 2 — Decode (Streaming the answer):</strong> The
              model generates 1 token at a time. Without caching, generating
              token #1,001 would force recomputing <code>K</code> and{' '}
              <code>V</code> for all 1,000 previous tokens over and over!
            </li>
          </ul>

          <h3>Three Engineering Breakthroughs That Make Long Contexts Fast</h3>
          <ol>
            <li>
              <strong>KV Cache:</strong> Because of causal masking, past
              tokens’ <code>K</code> and <code>V</code> vectors never change as
              new tokens are generated. We cache them in GPU VRAM so each new
              token only computes its own <code>q_new</code> and dots it against
              the cached keys — dropping per-token decode from{' '}
              <code>O(N²)</code> to <code>O(N)</code>!
            </li>
            <li>
              <strong>GQA (Grouped-Query Attention):</strong> At 128k context,
              the KV Cache itself eats tens of gigabytes of VRAM per user. GQA
              lets groups of 4–8 Query heads share a single Key/Value head —
              shrinking KV Cache memory by 4–8× with nearly identical accuracy.
            </li>
            <li>
              <strong>FlashAttention:</strong> Standard GPUs do math much
              faster than they can shuttle huge <code>N × N</code> matrices back
              and forth to main GPU memory (HBM). FlashAttention computes{' '}
              <em>exact</em> attention in small tiles inside ultra-fast on-chip
              SRAM without ever writing the giant <code>N × N</code> matrix to
              HBM — giving 2–4× speedups and linear <code>O(N)</code> memory!
            </li>
          </ol>
        </div>

        <KvCacheCostVisual />

        <QuickCheck
          conceptId="attention"
          id="attn-check-gqa"
          question="Why did modern 70B+ LLMs (Llama 3, Gemini, Qwen) switch from classic Multi-Head Attention (MHA) to Grouped-Query Attention (GQA)?"
          options={[
            'GQA eliminates the need for a Feed-Forward MLP layer.',
            'Sharing 1 Key/Value head across 4–8 Query heads shrinks KV Cache GPU memory by 4–8× with nearly identical accuracy.',
            'GQA removes causal masking during decode.',
            'GQA makes Prefill O(1) regardless of prompt length.',
          ]}
          correctIndex={1}
          explanation="At long contexts (32k–128k) and high concurrency, KV Cache VRAM is the primary serving bottleneck. GQA cuts KV heads by 4–8× so you can fit far more concurrent users and longer contexts on the same GPU."
        />

        <Callout variant="takeaway" label="Attention Summary — 5 Things to Remember">
          1. <strong>Attention routes context directly</strong> between any two
          tokens in <code>O(1)</code> hops. 2.{' '}
          <strong>Q searches, K advertises, V delivers</strong> — three separate
          projections allow asymmetric relationships. 3.{' '}
          <strong>Divide by √d_k</strong> so Softmax doesn’t saturate and kill
          gradients. 4. <strong>RoPE adds relative position</strong> and{' '}
          <strong>-∞ causal masking</strong> prevents peeking at future tokens.
          5. <strong>KV Cache + GQA + FlashAttention</strong> make 128k+
          contexts fast and memory-efficient in production.
        </Callout>
      </SectionBlock>
    </article>
  );
}
