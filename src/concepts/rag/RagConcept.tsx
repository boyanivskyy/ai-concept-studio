import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { OpenBookCompareVisual } from './visuals/OpenBookCompareVisual';
import { PipelineStepperVisual } from './visuals/PipelineStepperVisual';
import { ChunkingLabVisual } from './visuals/ChunkingLabVisual';
import { VectorSpaceVisual } from './visuals/VectorSpaceVisual';
import { HybridSearchVisual } from './visuals/HybridSearchVisual';
import { RerankerVisual } from './visuals/RerankerVisual';
import { RagTriadVisual } from './visuals/RagTriadVisual';

export function RagConcept() {
  return (
    <article>
      {/* Hero */}
      <header className="concept-hero">
        <div className="concept-hero__meta">
          <span className="pill pill--red">Concept 01</span>
          <span className="pill">7 Interactive Labs</span>
          <span className="pill">Foundations -&gt; Production</span>
        </div>
        <h1 className="concept-hero__title">
          Retrieval-Augmented Generation (RAG)
        </h1>
        <p className="concept-hero__lead">
          How to give a Large Language Model an accurate, up-to-date, verifiable
          memory without retraining a single weight — from the simplest mental
          model to hybrid search, cross-encoder reranking, and production
          evaluation.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Core Loop</div>
            <div className="hero-stat__value">Retrieve -&gt; Augment -&gt; Generate</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Key Benefit</div>
            <div className="hero-stat__value">Private, fresh, cited facts</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Primary Bottleneck</div>
            <div className="hero-stat__value">Retrieval precision &amp; recall</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Evaluation</div>
            <div className="hero-stat__value">The RAG Triad</div>
          </div>
        </div>
      </header>

      {/* SECTION 01 */}
      <SectionBlock
        id="why-rag"
        number="01"
        level="Foundations"
        title="Why RAG Exists: The Open-Book Exam"
      >
        <div className="section-block__prose">
          <p>
            A standalone Large Language Model (LLM) is like a brilliant student
            taking a <strong>closed-book exam</strong>. Everything it knows is
            frozen inside its neural weights from the day training ended. Ask it
            about your company’s 2026 HR handbook, yesterday’s outage, or an
            internal hardware torque spec, and it faces a problem: it does not
            know, yet it is trained to sound fluent and helpful — so it guesses
            (<strong>hallucinates</strong>).
          </p>
          <p>
            <strong>RAG turns that closed-book exam into an open-book exam.</strong>{' '}
            Before the LLM answers a question, a fast search system looks up the
            most relevant passages from your live knowledge base and pastes them
            directly into the prompt. The LLM no longer has to memorize your
            data — it only has to <em>read, reason over, and cite</em> the
            passages you hand it.
          </p>
        </div>

        <Callout variant="mental" label="One-Sentence Mental Model">
          <strong>RAG = Search Engine + LLM.</strong> First <em>Retrieve</em>{' '}
          relevant facts from your own documents, then <em>Augment</em> the
          user’s prompt with those facts, then let the LLM <em>Generate</em> a
          grounded answer with citations.
        </Callout>

        <OpenBookCompareVisual />

        <Callout variant="takeaway" label="Why not just fine-tune the model?">
          Fine-tuning teaches a model <em>style, format, or domain jargon</em>,
          not reliable factual recall — and you cannot fine-tune every 5 minutes
          when a Notion page changes or enforce per-user document permissions.
          With RAG, updating knowledge is as simple as updating a database row.
        </Callout>
      </SectionBlock>

      {/* SECTION 02 */}
      <SectionBlock
        id="two-pipelines"
        number="02"
        level="Foundations"
        title="The Two Pipelines: Offline Indexing vs. Online Querying"
      >
        <div className="section-block__prose">
          <p>
            The biggest clarity breakthrough when learning RAG is realizing it
            is not one pipeline — it is <strong>two separate pipelines</strong>{' '}
            connected by a shared index:
          </p>
          <p>
            <strong>1. Offline Indexing (Preparation):</strong> Runs in the
            background whenever documents are added or edited. It extracts text,
            splits it into focused chunks, converts each chunk into a numeric
            vector (an <em>embedding</em>), and stores them in an index.
          </p>
          <p>
            <strong>2. Online Querying (Runtime):</strong> Runs in milliseconds
            every time a user asks a question. It embeds the user’s question
            using the <strong>exact same embedding model</strong>, searches the
            index for the closest chunks, injects them into a prompt template,
            and calls the LLM.
          </p>
        </div>

        <PipelineStepperVisual />

        <Callout variant="warning" label="Golden Rule of Embeddings">
          Your indexing pipeline and query pipeline must use the{' '}
          <strong>exact same embedding model version</strong>. Changing the
          embedding model changes the coordinate system — meaning you must
          re-embed your documents to keep queries and chunks comparable.
        </Callout>
      </SectionBlock>

      {/* SECTION 03 */}
      <SectionBlock
        id="chunking"
        number="03"
        level="Core Mechanics"
        title="Chunking: Cutting Documents Without Losing Meaning"
      >
        <div className="section-block__prose">
          <p>
            Why can’t you just embed an entire 80-page PDF into a single vector?
            Two reasons: first, embedding models compress an entire input into
            one fixed-size vector — stuffing 40 topics into one vector averages
            them into blurry mush (<strong>signal dilution</strong>). Second,
            dumping whole books into an LLM prompt wastes tokens, slows latency,
            and distracts attention.
          </p>
          <p>
            Instead, we slice documents into <strong>chunks</strong> (typically
            200–500 tokens). That creates a classic tradeoff:
          </p>
          <p>
            • <strong>Too small</strong> (e.g., 1 sentence): high precision, but
            you lose surrounding context (“it expires in 15m” — <em>what</em>{' '}
            expires?).
            <br />• <strong>Too large</strong> (e.g., 2,000 tokens): rich
            context, but noisy embeddings and wasted prompt budget.
          </p>
          <p>
            <strong>Overlap</strong> (e.g., 10–20% shared text between adjacent
            chunks) acts as a safety net so a key fact sitting right on a cut
            boundary stays intact in at least one chunk. Even better,{' '}
            <strong>structure- or sentence-aware chunking</strong> avoids
            slicing right through the middle of a sentence.
          </p>
        </div>

        <ChunkingLabVisual />

        <QuickCheck
          conceptId="rag"
          id="rag-check-chunking"
          question="Why do production RAG pipelines include 10–20% overlap between adjacent chunks?"
          options={[
            'To make the vector database larger so HNSW graphs have more nodes.',
            'So a key fact sitting right on a chunk boundary remains intact in at least one chunk.',
            'Because embedding models reject inputs that do not repeat the previous sentence.',
            'To double the LLM context window automatically.',
          ]}
          correctIndex={1}
          explanation="Overlap acts as a boundary safety net. Without it, a hard cut can split a subject from its number or condition (e.g., splitting 'Refunds expire after' from '30 days'), causing retrieval to miss the complete fact."
        />
      </SectionBlock>

      {/* SECTION 04 */}
      <SectionBlock
        id="embeddings"
        number="04"
        level="Core Mechanics"
        title="Embeddings & Vector Space: Meaning as Geometry"
      >
        <div className="section-block__prose">
          <p>
            Traditional keyword search fails when a user asks{' '}
            <em>“How long do login access tokens last?”</em> while your doc says{' '}
            <em>“JWTs expire after 15 minutes.”</em> Zero overlapping words, yet
            the exact same meaning.
          </p>
          <p>
            An <strong>embedding model</strong> solves this by mapping text into
            a high-dimensional coordinate space (commonly 768 to 3,072
            dimensions) trained so that <strong>similar meaning = small angle</strong>.
            Below, we project that space down to 2D so you can click anywhere
            and watch the exact geometry of <strong>Cosine Similarity</strong>.
          </p>
        </div>

        <Callout variant="formula" label="Cosine Similarity Formula">
          <div className="formula-display">
            cos(θ) = (Q · D) / (‖Q‖ × ‖D‖) ∈ [-1, 1]
          </div>
          It measures the <strong>angle</strong> between two vectors, ignoring
          their length. When vectors are L2-normalized (<code>‖v‖ = 1</code>,
          standard for modern embedding APIs), Cosine Similarity simplifies to a
          single blazing-fast <strong>dot product</strong> <code>Q · D</code>.
        </Callout>

        <VectorSpaceVisual />
      </SectionBlock>

      {/* SECTION 05 */}
      <SectionBlock
        id="hybrid-search"
        number="05"
        level="Deep Dive"
        title="Retrieval at Scale: HNSW Graphs & Hybrid Search (BM25 + RRF)"
      >
        <div className="section-block__prose">
          <p>
            Computing exact cosine similarity against 50 million vectors on
            every query is <code>O(N)</code> — far too slow. Production vector
            databases use <strong>Approximate Nearest Neighbor (ANN)</strong>{' '}
            indexes, most commonly <strong>HNSW</strong> (Hierarchical Navigable
            Small World graphs). Think of HNSW like a road atlas: top layers
            have long-distance expressways to jump across the continent in 3
            hops; lower layers have local streets to zero in on the exact
            neighborhood in <code>O(log N)</code> time.
          </p>
          <p>
            Yet even perfect vector search has a famous blind spot:{' '}
            <strong>exact identifiers</strong>. Rare error codes (
            <code>ERR_4092</code>), product SKUs, function names, and acronyms
            often get smeared into generic concepts by dense embeddings.
          </p>
          <p>
            The production fix is <strong>Hybrid Search</strong>: run classic
            lexical search (<strong>BM25</strong>, which rewards exact rare
            terms) in parallel with <strong>Dense Vector Search</strong>, then
            merge the two ranked lists using{' '}
            <strong>Reciprocal Rank Fusion (RRF)</strong>.
          </p>
        </div>

        <Callout variant="formula" label="Reciprocal Rank Fusion (RRF)">
          <div className="formula-display">
            RRF(d) = Σ 1 / (k + rank_i(d)) &nbsp;&nbsp; (typically k = 60)
          </div>
          Because BM25 scores (unbounded, e.g. <code>0..18.4</code>) and Cosine
          scores (<code>0..1</code>) live on incompatible scales, RRF ignores
          raw scores and fuses <strong>ranks</strong> instead — simple,
          parameter-light, and shockingly strong in practice.
        </Callout>

        <HybridSearchVisual />

        <QuickCheck
          conceptId="rag"
          id="rag-check-rrf"
          question="Why does Reciprocal Rank Fusion (RRF) combine rank positions instead of adding raw BM25 and Cosine Similarity scores directly?"
          options={[
            'BM25 scores are unbounded (e.g. 0..18+) while Cosine Similarity is bounded (-1..1), so raw addition would let BM25 dominate.',
            'Cosine Similarity cannot be computed on GPUs.',
            'RRF deletes all BM25 matches whenever a vector match exists.',
            'Ranks use less disk space in the offline index.',
          ]}
          correctIndex={0}
          explanation="BM25 and Cosine live on completely incompatible numeric scales. Fusing ranks via 1 / (k + rank) normalizes both lists without brittle score-calibration hacks."
        />
      </SectionBlock>

      {/* SECTION 06 */}
      <SectionBlock
        id="reranking"
        number="06"
        level="Deep Dive"
        title="Two-Stage Retrieval: Cross-Encoder Reranking & Prompt Design"
      >
        <div className="section-block__prose">
          <p>
            Embedding models are <strong>Bi-Encoders</strong>: they encode the
            document offline and the query online <em>independently</em>, never
            letting the query’s words attend directly to the document’s words.
            That makes them fast enough to search millions of chunks, but
            occasionally fooled by surface overlap.
          </p>
          <p>
            In <strong>Two-Stage Retrieval</strong>, Stage 1 (Hybrid Search)
            casts a wide net and grabs the top 20–50 candidates in ~15ms. Stage
            2 passes those pairs <code>[query, chunk]</code> through a{' '}
            <strong>Cross-Encoder Reranker</strong>, which reads both together
            with full transformer self-attention and outputs a crisp relevance
            score — keeping only the sharpest Top 3–5 chunks for the LLM.
          </p>
          <p>
            Finally, <strong>Prompt Augmentation</strong> matters more than
            people expect: LLMs exhibit a <strong>“Lost in the Middle”</strong>{' '}
            effect (highest recall for facts placed at the very start or end of
            context). Placing your highest-reranked chunks first, numbering them{' '}
            <code>[1]</code>, <code>[2]</code>, and explicitly instructing the
            model to abstain when evidence is absent cuts hallucinations
            dramatically.
          </p>
        </div>

        <RerankerVisual />

        <QuickCheck
          conceptId="rag"
          id="rag-check-rerank"
          question="If Cross-Encoder Rerankers are more accurate than Bi-Encoder embeddings, why don't we run a Cross-Encoder directly over all 10 million documents?"
          options={[
            'Cross-Encoders can only read 10 words at a time.',
            'Cross-Encoders must jointly encode every [query, doc] pair at query time — precomputed document vectors are impossible, making 10M pairs far too slow.',
            'Bi-Encoders are always more accurate on short queries.',
            'Cross-Encoders do not work with Hybrid Search.',
          ]}
          correctIndex={1}
          explanation="That's why production uses Two-Stage Retrieval: fast Bi-Encoder + BM25 grabs the Top-50 in ~15ms, and the slower Cross-Encoder reranks only those 50 pairs to pick the sharpest Top-5."
        />
      </SectionBlock>

      {/* SECTION 07 */}
      <SectionBlock
        id="production"
        number="07"
        level="Production"
        title="Beyond Naive RAG: Advanced Patterns & The Evaluation Triad"
      >
        <div className="section-block__prose">
          <p>
            Once your baseline hybrid + reranked RAG pipeline is running, three
            advanced patterns solve the hardest remaining edge cases:
          </p>
          <div className="split-3" style={{ margin: '1.25rem 0' }}>
            <div className="panel panel--white">
              <div className="panel__kicker">
                <span>Pattern A</span>
              </div>
              <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                Query Rewriting &amp; HyDE
              </strong>
              <p style={{ fontSize: '0.84rem' }}>
                Rewrite ambiguous follow-ups (“what about EU?”) into standalone
                queries, or generate a hypothetical answer (HyDE) and embed{' '}
                <em>that</em> so it matches answer-shaped chunks.
              </p>
            </div>
            <div className="panel panel--white">
              <div className="panel__kicker">
                <span>Pattern B</span>
              </div>
              <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                Small-to-Big (Parent Doc)
              </strong>
              <p style={{ fontSize: '0.84rem' }}>
                Embed small, crisp child chunks (~150 tokens) for razor-sharp
                retrieval, then return their larger parent section (~800 tokens)
                to the LLM so it has full surrounding context.
              </p>
            </div>
            <div className="panel panel--white">
              <div className="panel__kicker">
                <span>Pattern C</span>
              </div>
              <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                Agentic RAG
              </strong>
              <p style={{ fontSize: '0.84rem' }}>
                Give the LLM a search tool so it can decompose multi-hop
                questions, inspect results, refine its own query if retrieval
                came back weak, and synthesize across multiple sources.
              </p>
            </div>
          </div>
          <p>
            Finally, never tune a RAG system by vibes. Every RAG failure is
            either a <strong>retrieval bug</strong> or a{' '}
            <strong>generation bug</strong>. Measure all three edges of the{' '}
            <strong>RAG Triad</strong> so you immediately know which component
            to fix:
          </p>
        </div>

        <RagTriadVisual />

        <Callout variant="takeaway" label="Production Checklist — Remember These 5 Rules">
          1. <strong>Start with Hybrid Search (BM25 + Vectors)</strong> — pure
          vectors miss exact IDs. 2. <strong>Use sentence-aware chunking + overlap</strong>{' '}
          so facts don’t get sliced in half. 3. <strong>Add a Cross-Encoder Reranker</strong>{' '}
          — it is the highest-ROI accuracy boost in RAG. 4.{' '}
          <strong>Enforce permissions via metadata filters</strong> before
          retrieval, never after. 5. <strong>Evaluate retrieval separately from generation</strong>{' '}
          using the RAG Triad.
        </Callout>
      </SectionBlock>
    </article>
  );
}
