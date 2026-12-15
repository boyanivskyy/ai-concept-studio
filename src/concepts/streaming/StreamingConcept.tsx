import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { SsePartialJsonVisual } from './visuals/SsePartialJsonVisual';
import { TtftVsTpsVisual } from './visuals/TtftVsTpsVisual';
import { GenerativeUiVisual } from './visuals/GenerativeUiVisual';

export function StreamingConcept() {
  return (
    <article>
      {/* HERO */}
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 06 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">Streaming &amp; Generative UI</h1>
        <p className="concept-hero__lead">
          This is where Frontend Engineers have an unfair advantage in AI.
          Traditional REST endpoints make users stare at a spinner for 6
          seconds. Combining <strong>Server-Sent Events (SSE)</strong>,{' '}
          <strong>Partial JSON Hydration</strong>, and{' '}
          <strong>Typed Generative UI</strong> turns raw token streams into
          instant, interactive product interfaces.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Wire Protocol</div>
            <div className="hero-stat__val">SSE / ReadableStream</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Target TTFT</div>
            <div className="hero-stat__val">&lt; 600 ms</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Structured Stream</div>
            <div className="hero-stat__val">Partial JSON</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">UI Pattern</div>
            <div className="hero-stat__val">Typed Components</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="sse-partial-json"
        number="01"
        level="Foundations"
        title="SSE Streams & Partial JSON Parsing (Hydrating Before the Closing Brace)"
      >
        <div className="section-block__prose">
          <p>
            Unlike a database query that returns all rows at once, an LLM
            generates one token at a time over several seconds. Sending tokens
            over <strong>Server-Sent Events (SSE)</strong> (<code>Content-Type:
            text/event-stream</code>) lets the browser read chunks incrementally
            with the native Fetch <code>response.body.getReader()</code> API.
          </p>
          <p>
            The catch? If the LLM is streaming structured JSON for a UI card,{' '}
            <code>JSON.parse()</code> throws a <code>SyntaxError</code> until
            the very last <code>&#125;</code> arrives! A{' '}
            <strong>Partial JSON Parser</strong> (used under the hood by tools
            like Vercel AI SDK’s <code>streamObject</code>) auto-closes open
            quotes and braces on every chunk so your React component renders
            each field the millisecond it arrives.
          </p>
          <div className="code-block">{`// Browser consumption pattern with native Fetch ReadableStream
const res = await fetch('/api/stream-incident', { method: 'POST', signal: abortCtrl.signal });
const reader = res.body!.getReader();
const decoder = new TextDecoder();
let buffer = '';

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  setPartialCard(parsePartialJson(buffer)); // Hydrate React UI progressively!
}`}</div>
        </div>

        <SsePartialJsonVisual />

        <QuickCheck
          conceptId="streaming"
          id="stream-check-partial"
          question="Why does a streaming structured-UI app need a Partial JSON Parser instead of calling native JSON.parse() on every SSE chunk?"
          options={[
            'Native JSON.parse() is blocked inside React components.',
            'An incomplete JSON buffer lacks closing quotes/braces and throws SyntaxError until the final token arrives — defeating streaming UX.',
            'SSE streams use XML instead of JSON.',
            'Partial JSON parsers reduce LLM token pricing by 50%.',
          ]}
          correctIndex={1}
          explanation="Waiting for the final closing brace turns a streamed response back into a blocking spinner. A partial parser safely extracts completed and in-flight keys so the UI hydrates progressively."
        />
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="ttft-vs-tps"
        number="02"
        level="Core Mechanics"
        title="Perceived Latency: TTFT vs. TPS & Cancellation Discipline"
      >
        <div className="section-block__prose">
          <p>
            Two backends can take the exact same <code>4.8 seconds</code> total
            and feel completely different to a human:
          </p>
          <ul>
            <li>
              <strong>Blocking REST:</strong> 4.8s blank spinner → sudden wall
              of text. Feels broken.
            </li>
            <li>
              <strong>SSE Streaming:</strong> 0.5s TTFT → smooth 45 tokens/sec
              stream (faster than human reading speed of ~6 tok/s). Feels
              instantaneous!
            </li>
          </ul>
          <p>
            <strong>Frontend production rule:</strong> Always wire an{' '}
            <code>AbortController</code> to a visible <strong>Stop</strong>{' '}
            button and component unmount — aborting the HTTP stream stops
            wasted server output tokens immediately!
          </p>
        </div>

        <TtftVsTpsVisual />

        <QuickCheck
          conceptId="streaming"
          id="stream-check-abort"
          question="Why should every streaming AI UI wire an AbortController to a Stop button and React useEffect cleanup?"
          options={[
            'Without aborting, the backend keeps generating and billing output tokens even after the user clicks away or sends a new prompt.',
            'Browsers refuse to open SSE connections without an AbortController.',
            'AbortController increases Tokens Per Second (TPS).',
            'It prevents CORS errors.',
          ]}
          correctIndex={0}
          explanation="Canceling an in-flight fetch/SSE stream signals the backend to close the upstream LLM stream, saving expensive output tokens and preventing stale chunks from overwriting newer UI state."
        />
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="generative-ui"
        number="03"
        level="Production"
        title="Beyond Chat Bubbles: Typed Generative UI & Optimistic Tool States"
      >
        <div className="section-block__prose">
          <p>
            Walls of markdown are a lazy default for AI products. When an LLM
            has access to typed tools + Constrained Decoding, your UI doesn’t
            have to render plain text — it can map a tool result directly to a{' '}
            <strong>real, audited component from your design system</strong>:
          </p>
          <ul>
            <li>
              <strong>Safe &amp; Deterministic:</strong> The LLM does{' '}
              <em>not</em> generate raw untrusted HTML or JavaScript. It only
              chooses a registered component name (e.g.{' '}
              <code>DeploymentAlertCard</code>) and validated JSON props.
            </li>
            <li>
              <strong>Optimistic Tool States:</strong> While a tool executes on
              the server (<code>status: &quot;calling&quot;</code>), render a
              structured skeleton badge (<em>“Querying payments-api metrics…”</em>)
              instead of a generic spinner, then swap seamlessly to the hydrated
              card on <code>status: &quot;result&quot;</code>.
            </li>
          </ul>
        </div>

        <GenerativeUiVisual />

        <QuickCheck
          conceptId="streaming"
          id="stream-check-genui"
          question="In production Typed Generative UI, why is it far safer to let the LLM output { component, props } JSON than raw HTML/JSX?"
          options={[
            'JSON uses fewer bytes than HTML.',
            'Your frontend renders only audited, pre-built design-system components with Zod-validated props — eliminating XSS risks and broken layouts.',
            'LLMs cannot generate HTML tags.',
            'React does not support rendering components conditionally.',
          ]}
          correctIndex={1}
          explanation="Mapping constrained JSON payloads to a whitelist of audited React components gives you full design-system consistency, interactive buttons, and zero XSS exposure."
        />

        <Callout variant="takeaway" label="Streaming & Generative UI — 5 Frontend Rules">
          1. <strong>Stream via SSE / ReadableStream</strong> so users start
          reading at TTFT (&lt;600ms) instead of waiting for total completion.
          2. <strong>Use a Partial JSON Parser</strong> to hydrate structured
          cards before the closing <code>&#125;</code>. 3.{' '}
          <strong>Always wire AbortController</strong> for Stop buttons and
          unmount cleanup. 4. <strong>Show explicit tool-call states</strong>{' '}
          (calling → hydrated → error/retry). 5.{' '}
          <strong>Prefer Typed Generative UI components</strong> over walls of
          markdown whenever the user needs to inspect data or take action.
        </Callout>
      </SectionBlock>
    </article>
  );
}
