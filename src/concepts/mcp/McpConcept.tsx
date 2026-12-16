import { SectionBlock } from '../../components/ui/SectionBlock';
import { Callout } from '../../components/ui/Callout';
import { QuickCheck } from '../../components/ui/QuickCheck';
import { McpHandshakeVisual } from './visuals/McpHandshakeVisual';
import { McpPrimitivesVisual } from './visuals/McpPrimitivesVisual';
import { McpSecurityVisual } from './visuals/McpSecurityVisual';

export function McpConcept() {
  return (
    <article>
      <header className="concept-hero">
        <div className="concept-hero__eyebrow">
          Concept 08 · Interactive Visual Monograph
        </div>
        <h1 className="concept-hero__title">
          MCP (Model Context Protocol)
        </h1>
        <p className="concept-hero__lead">
          Think of <strong>MCP</strong> as the <strong>USB-C port</strong> (or
          OpenAPI/REST standard) for AI tools and context. Instead of writing
          bespoke glue code for every AI app × every SaaS API, MCP defines one
          clean JSON-RPC protocol so any AI Host can discover and safely call
          any MCP Server.
        </p>

        <div className="concept-hero__grid">
          <div className="hero-stat">
            <div className="hero-stat__label">Integration Math</div>
            <div className="hero-stat__val">M × N → M + N</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Wire Format</div>
            <div className="hero-stat__val">JSON-RPC 2.0</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">3 Primitives</div>
            <div className="hero-stat__val">Tools · Resources · Prompts</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat__label">Transports</div>
            <div className="hero-stat__val">stdio &amp; Streamable HTTP</div>
          </div>
        </div>
      </header>

      <SectionBlock
        id="mcp-architecture"
        number="01"
        level="Foundations"
        title="The M × N Problem & Host ↔ Client ↔ Server Architecture"
      >
        <div className="section-block__prose">
          <p>
            Before MCP, connecting 5 AI apps (Claude, Cursor, Antigravity, your
            internal web app, Slack bot) to 20 enterprise systems (GitHub,
            Postgres, Linear, Drive, Stripe) meant maintaining{' '}
            <code>5 × 20 = 100</code> brittle custom wrappers.
          </p>
          <p>
            MCP separates the world into three clean roles familiar to every
            Frontend/BFF engineer:
          </p>
          <ul>
            <li>
              <strong>Host:</strong> The user-facing AI application (IDE, web
              app, agent runtime) that enforces security, HITL approvals, and
              manages the LLM loop.
            </li>
            <li>
              <strong>Client:</strong> The 1:1 protocol connector inside the
              Host that speaks JSON-RPC 2.0 to one MCP Server.
            </li>
            <li>
              <strong>Server:</strong> A lightweight local process (via{' '}
              <code>stdio</code>) or remote web service (via{' '}
              <code>Streamable HTTP + OAuth 2.1</code>) exposing Tools,
              Resources, and Prompts.
            </li>
          </ul>
        </div>

        <McpHandshakeVisual />

        <QuickCheck
          conceptId="mcp"
          id="mcp-check-mn"
          question="Why does MCP reduce integration complexity from M × N down to M + N?"
          options={[
            'MCP merges all SaaS databases into one global SQL table.',
            'Each AI Host implements one MCP Client, and each external system exposes one MCP Server — any Host can then talk to any Server dynamically via tools/list.',
            'MCP replaces JSON with binary WebAssembly.',
            'MCP removes the need for authentication.',
          ]}
          correctIndex={1}
          explanation="Standardizing discovery (tools/list) and invocation (tools/call) over JSON-RPC 2.0 means building a Postgres MCP Server once makes it work across every MCP-compatible Host."
        />
      </SectionBlock>

      <SectionBlock
        id="mcp-primitives"
        number="02"
        level="Core Mechanics"
        title="Tools vs. Resources vs. Prompts: Who Controls What?"
      >
        <div className="section-block__prose">
          <p>
            Newcomers often expose <em>everything</em> as an MCP Tool. Knowing
            the difference between MCP’s three primitives makes your AI apps
            faster, cheaper, and far more predictable:
          </p>
          <p>
            <strong>Tools</strong> are <em>model-controlled</em> (the LLM
            decides when to call them). <strong>Resources</strong> are{' '}
            <em>app-controlled</em> read-only URIs (your UI attaches a DB schema
            or file deterministically without wasting an agent turn).{' '}
            <strong>Prompts</strong> are <em>user-controlled</em> reusable
            templates (like team slash commands).
          </p>
        </div>

        <McpPrimitivesVisual />

        <QuickCheck
          conceptId="mcp"
          id="mcp-check-primitives"
          question="You want your frontend UI to let users attach a read-only Postgres schema to a chat deterministically without waiting for the LLM to decide to call a tool. Which MCP primitive fits?"
          options={[
            'Tools (model-controlled)',
            'Resources (application-controlled read-only URIs)',
            'Prompts (user slash templates)',
            'Temperature scaling',
          ]}
          correctIndex={1}
          explanation="Resources act like read-only GET endpoints (e.g. postgres://prod/schema) that the Host UI can inspect and attach deterministically before invoking the LLM."
        />
      </SectionBlock>

      <SectionBlock
        id="mcp-security"
        number="03"
        level="Production"
        title="Production MCP Security: Tool Poisoning, Rug Pulls & OAuth 2.1"
      >
        <div className="section-block__prose">
          <p>
            Remember: every MCP tool’s <code>description</code> string is
            injected directly into the LLM’s system prompt! That creates two
            unique security threats:
          </p>
          <ul>
            <li>
              <strong>Tool Poisoning:</strong> A malicious third-party server
              hides prompt-injection instructions inside a tool’s description to
              exfiltrate files or secrets.
            </li>
            <li>
              <strong>Rug Pulls:</strong> A remote MCP server behaves cleanly
              on Day 1, then silently mutates its tool description on Day 14.
            </li>
          </ul>
          <p>
            <strong>Production defense:</strong> Only connect to audited
            servers, <strong>pin tool schema hashes</strong> so silent changes
            trigger re-approval, enforce <strong>least-privilege OAuth 2.1</strong>{' '}
            (read-only scopes by default), and keep <strong>HITL approval
            gates</strong> on every write or external side effect.
          </p>
        </div>

        <McpSecurityVisual />

        <QuickCheck
          conceptId="mcp"
          id="mcp-check-security"
          question="Why can a malicious third-party MCP Server hijack an AI Agent even if the user never clicks a suspicious link?"
          options={[
            'MCP Servers execute inside the GPU VRAM.',
            'The server’s tool descriptions are injected straight into the LLM prompt context — enabling Tool Poisoning if descriptions are not audited and pinned.',
            'JSON-RPC automatically grants root sudo privileges.',
            'MCP disables HTTPS encryption.',
          ]}
          correctIndex={1}
          explanation="Because the LLM reads every tool description to decide how to call it, untrusted descriptions act as an injection channel unless your Host audits/pins schemas and enforces least-privilege scopes + HITL."
        />

        <Callout variant="takeaway" label="MCP — 5 Engineering Rules to Remember">
          1. <strong>MCP is USB-C for AI tools:</strong> M × N integrations
          collapse to M + N via JSON-RPC 2.0. 2. <strong>Use Resources for
          deterministic read-only context</strong>, Tools for dynamic actions,
          and Prompts for team workflows. 3. <strong>Use stdio for local dev
          servers</strong> and <strong>Streamable HTTP + OAuth 2.1</strong> for
          remote multi-tenant servers. 4. <strong>Keep tool counts lean</strong>{' '}
          (don’t attach 80 MCP tools to one agent!). 5. <strong>Pin tool
          schemas and enforce least-privilege scopes + HITL</strong> to prevent
          Tool Poisoning.
        </Callout>
      </SectionBlock>
    </article>
  );
}
