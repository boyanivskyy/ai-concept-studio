import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { QuantizationLabVisual } from './visuals/QuantizationLabVisual';
import { SpeculativeDecodeVisual } from './visuals/SpeculativeDecodeVisual';
import { CloudVsWebGpuVisual } from './visuals/CloudVsWebGpuVisual';

export function InferenceConcept() {
  return (
    <article>
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 09 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">
          Inference, Quantization &amp; Local WebGPU AI
        </h1>
        <p className="concept-hero__lead">
          Why does a 70B model need two $30,000 GPUs in FP16 yet run on a
          MacBook in 4-bit? Why is token generation memory-bound? And when can
          frontend engineers run LLMs <strong>directly in the browser via
          WebGPU</strong> at $0 inference cost? This chapter demystifies the
          hardware layer.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">FP16 → Q4 Savings</div>
            <div className="hero-stat__val">~72% Less VRAM</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Decode Bottleneck</div>
            <div className="hero-stat__val">Memory Bandwidth</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Speculative Decode</div>
            <div className="hero-stat__val">2–3× Lossless</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Browser AI</div>
            <div className="hero-stat__val">WebGPU ($0 API)</div>
          </div>
        </div>
      </header>

      <SectionBlock
        id="quantization"
        number="01"
        level="Foundations"
        title="Quantization: How 4-Bit Weights Shrink Models by 4×"
      >
        <div className="section-block__prose">
          <p>
            Every weight in an LLM is a floating-point number. In standard{' '}
            <strong>FP16</strong> (16 bits = 2 bytes), a 14-billion-parameter
            model needs <code>14B × 2 = 28 GB</code> of RAM just to load its
            weights — too big for a 16 GB laptop or a 24 GB GPU.
          </p>
          <p>
            <strong>Quantization</strong> maps those high-precision floats onto
            a smaller integer grid (8-bit <code>INT8</code> or 4-bit{' '}
            <code>NF4 / Q4_K_M</code>) with a tiny per-block scale factor.
            Because neural networks are remarkably robust to small rounding
            noise, 4-bit quantization keeps <strong>~98.5% of original quality</strong>{' '}
            while shrinking RAM by 4× and boosting decode speed 3×!
          </p>
        </div>

        <QuantizationLabVisual />

        <QuickCheck
          conceptId="inference"
          id="inf-check-quant"
          question="Why does 4-bit quantization (Q4) make LLM token generation FASTER in addition to using less GPU RAM?"
          options={[
            '4-bit numbers skip Softmax.',
            'LLM decoding is memory-bandwidth bound — reading 4× fewer bytes of weights from GPU VRAM per generated token directly speeds up tokens/sec.',
            'Q4 deletes 75% of the vocabulary.',
            'It turns the GPU into a CPU.',
          ]}
          correctIndex={1}
          explanation="Generating 1 token requires streaming ALL model weights from GPU memory into compute cores. Cutting weight size by 4× means 4× less data to shuttle across memory bandwidth per token."
        />
      </SectionBlock>

      <SectionBlock
        id="speculative-decoding"
        number="02"
        level="Core Mechanics"
        title="Speculative Decoding: Draft Small, Verify Big in Parallel"
      >
        <div className="section-block__prose">
          <p>
            Because reading a 70B model’s weights from VRAM takes almost the
            same time whether you score <strong>1 token</strong> or{' '}
            <strong>5 tokens in parallel</strong>, inference engines use a
            clever trick called <strong>Speculative Decoding</strong>:
          </p>
          <ol>
            <li>
              A tiny, ultra-fast <strong>Draft Model</strong> (e.g. 1B params)
              guesses the next 4–5 tokens in milliseconds.
            </li>
            <li>
              The giant <strong>Target Model</strong> (70B) verifies all 5
              draft tokens in <em>one single parallel forward pass</em>.
            </li>
            <li>
              Every matching token is accepted immediately; at the first
              mismatch, the target model substitutes its own exact token —
              guaranteeing <strong>100% mathematically identical output</strong>{' '}
              at 2–3× the speed!
            </li>
          </ol>
        </div>

        <SpeculativeDecodeVisual />

        <QuickCheck
          conceptId="inference"
          id="inf-check-spec"
          question="Does Speculative Decoding sacrifice output quality compared to running the big target model normally?"
          options={[
            'Yes — it uses the small draft model’s guesses even when the big model disagrees.',
            'No — the big target model verifies every draft token in parallel and rejects/corrects any mismatch, producing mathematically identical distributions.',
            'Only for JSON outputs.',
            'Yes — it lowers accuracy by 15%.',
          ]}
          correctIndex={1}
          explanation="Speculative Decoding is strictly lossless: the draft model only proposes candidates, while the target model mathematically accepts or resamples from its exact distribution."
        />
      </SectionBlock>

      <SectionBlock
        id="webgpu-local"
        number="03"
        level="Production"
        title="Local & Browser AI (WebGPU / Transformers.js): The Frontend Superpower"
      >
        <div className="section-block__prose">
          <p>
            Thanks to <strong>WebGPU</strong>, 4-bit quantization, and libraries
            like <code>Transformers.js</code> / <code>WebLLM</code> (plus
            built-in browser APIs like Chrome’s Prompt API), frontend engineers
            can now run 1B–3B models and local embeddings{' '}
            <strong>directly on the user’s GPU inside the browser tab</strong>!
          </p>
          <p>
            <strong>Hybrid Cloud + Edge pattern:</strong> Use local browser AI
            for instant autocomplete, privacy-sensitive PII redaction, offline
            note search, and small summarization ($0 server cost), and escalate
            to a Cloud Frontier API only when deep reasoning or live server
            tools are needed.
          </p>
        </div>

        <CloudVsWebGpuVisual />

        <QuickCheck
          conceptId="inference"
          id="inf-check-webgpu"
          question="Which feature is the BEST fit for running a local 1.5B–3B Q4 model inside the browser via WebGPU?"
          options={[
            'Multi-file repository refactoring requiring 128k context and frontier reasoning.',
            'Offline-capable PII redaction, instant form autocomplete, or private local note summarization at $0 API cost.',
            'Training a 70B model from scratch in a mobile browser.',
            'Replacing PostgreSQL transactions.',
          ]}
          correctIndex={1}
          explanation="Small quantized browser models shine for privacy-first, offline, high-frequency micro-tasks where $0 marginal API cost and zero network latency matter most."
        />

        <Callout variant="takeaway" label="Inference & Edge AI — 5 Rules to Remember">
          1. <strong>Decode is memory-bandwidth bound</strong> — weight size
          dictates speed. 2. <strong>4-bit quantization (Q4 / NF4)</strong> is
          the sweet spot (~72% VRAM savings, ~98.5% quality). 3.{' '}
          <strong>Avoid 2-bit quantization</strong> for reasoning or coding
          tasks. 4. <strong>Speculative Decoding</strong> gives 2–3× lossless
          speedup on predictable text/code. 5. <strong>Pair Browser WebGPU
          with Cloud APIs</strong> to save thousands/month on simple, private,
          or offline micro-tasks.
        </Callout>
      </SectionBlock>
    </article>
  );
}
