# Integration review — 2026-11-29

Target branch reviewed: `fix/railway-prisma-runtime` at `e12935842685502dc58bd6c68c1321ea65d26bfc`.

## Scope and architecture findings

- The application is a Next.js 16 / React 19 / TypeScript / Bun app backed by Prisma + SQLite.
- AI providers are centralized in `src/lib/providers.ts`; BYOK credentials are encrypted in `ProviderKey`.
- Agent execution is currently process-local: `startAgentRun` creates a DB row then starts a detached in-process promise. It is not a durable distributed worker queue and may be interrupted by process restarts or scale-out.
- The existing agent has tool execution, self-review, and short employee memory. This is not model training or verified cross-project learning.
- The existing `/api/tools` route only toggles tool metadata; it is not an MCP client.
- Existing page-reader tooling and `net-guard.ts` provide a starting point for URL validation, but outbound fetchers still need egress controls at the worker/container boundary.
- Existing `ProviderKey.apiKey` is required by the current UI/API flow. Local Ollama needs a no-key path; this integration adds one for Ollama only.\n- CI also exposed a pre-existing schema/code mismatch: game API routes referenced `GameProject` and `GameVersion`, but those models were absent from Prisma schema. Added the missing models and unique version index in this branch. This is a schema change only; no production database push or migration was run.

## Integrations added in this branch

### Ollama provider
- Added an OpenAI-compatible Ollama preset.
- Local default is `http://localhost:11434/v1`; in a Railway deployment this means the app container itself, not the user's PC. Set a reachable private-network service URL or use Ollama Cloud with an API key.
- No model is claimed to be free or available until installed/served by the configured Ollama host.

### Scrapling
- Added an isolated Python worker service and a Next.js proxy endpoint.
- The worker is intentionally separate from the main Next.js process because browser dependencies and crawling workloads should not be installed into the production web image.
- The first adapter uses Scrapling's HTTP Fetcher and Markdown extraction in a separate Python worker. A second isolated service under `services/scrapling-mcp` uses the official Scrapling container and exposes its Streamable HTTP MCP tools (including browser sessions) to BuildApp's MCP client.
- The official Scrapling MCP service requires `SCRAPLING_MCP_AUTH_TOKEN` and `SCRAPLING_ALLOWED_HOST`; BuildApp connects through `MCP_SERVER_URL` and `MCP_SERVER_TOKEN`. For a trusted Railway private hostname ending in `.railway.internal`, explicitly set `MCP_ALLOW_PRIVATE_NETWORK=true` on BuildApp.
- Browser scraping is powerful and can visit arbitrary websites; apply outbound egress restrictions, resource limits, allowed-host protection, and user authorization before production use.
- Configure `SCRAPLING_SERVICE_URL` and `SCRAPLING_SERVICE_TOKEN` only after deploying the worker privately. The worker must also have outbound network egress restrictions; URL checks alone do not fully prevent DNS rebinding/redirect-based SSRF.

### Public APIs catalog
- Added a read-only endpoint that fetches the upstream Public APIs README, parses entries, caches for one hour, and supports text/category filters.
- The source repository is MIT-licensed. Individual API providers have their own terms, authentication requirements, quotas, and commercial-use rules; the catalog is not a guarantee that every listed API is free or unrestricted.

### MCP client
- Added a small Streamable HTTP MCP client for one server configured via environment variables.
- Supports initialize, tools/list, and tools/call over Streamable HTTP with Bearer authentication; no stdio transport, OAuth flow, multi-server registry, or persistent MCP session store yet. Agent tool results are currently flattened to bounded text/JSON; MCP image content blocks are not yet forwarded as native model images. The agent runner can discover MCP tools, but tool execution is disabled by default and requires an explicit comma-separated `MCP_AGENT_ALLOWED_TOOLS` allowlist. MCP tool output is treated as untrusted and common credential fields/Bearer tokens are redacted before agent logs.
- MCP tool calls can have side effects. Keep the endpoint behind BuildApp's admin session and only configure trusted MCP servers.

### Awesome LLM Apps review
- Reviewed `Shubhamsaboo/awesome-llm-apps` as a source of runnable reference implementations (agents, RAG, MCP and skills).
- Decision: do not bulk-copy or install its examples. Select individual patterns only after checking the exact subproject license, dependency health, runtime boundary, security model, and whether BuildApp already has the capability.
- Its repository-level Apache-2.0 notice does not automatically replace the license review of every bundled dependency/model/dataset.

## Validation limitations

GitHub Actions run #46207530673 (commit `c0b1100e122111d3253a8cad486f06007540c826`) completed successfully: dependency install, frozen-lock verification, Prisma client generation, ESLint, TypeScript check, Python worker syntax, MCP entrypoint shell syntax, and Next.js build all passed. Later commits on this branch after that verified code commit are documentation-only. The Scrapling Docker images were not built in this workflow, and no Railway deployment or production database push was run.

## Awesome LLM Apps — selected review

Repository reviewed: [Shubhamsaboo/awesome-llm-apps](https://github.com/Shubhamsaboo/awesome-llm-apps). The README groups runnable examples into agent skills, standalone apps, starter agents, advanced agents, voice agents, RAG, and MCP-related examples. Its repository LICENSE is Apache-2.0.

Useful candidates to adapt later (not copied in this PR):
- **Self-Improving Agent Skills**: useful pattern for a bounded optimize → evaluate → keep/revert loop. BuildApp should implement this against its own regression suite rather than allowing an agent to rewrite production prompts unchecked.
- **Commit Archaeologist**: useful pattern for retrieving why a code region exists from Git history and linked changes.
- **Dependency Doctor**: useful pattern for manifest hygiene and detecting risky dependency changes.
- **Scope Creep Detector**: useful pattern for comparing a patch with its stated task and flagging unrelated changes.

Decision: adopt these as design references for BuildApp's learning/evaluation pipeline. Do not clone the full repository or install its examples wholesale; each app has its own dependencies, provider keys, model/data terms, and execution assumptions. The Apache-2.0 repository license is not a blanket approval for every model, dataset, external service, or transitive dependency used by an example.


## Review handoff

- This branch is a single squashed integration commit based on `fix/railway-prisma-runtime`.
- Runtime configuration and database schema application remain an explicit operator step; this PR does not change Railway production state.
- Review the Scrapling worker egress policy and the MCP tool allowlist before enabling any browser/action tools for agents.
