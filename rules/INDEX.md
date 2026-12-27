# Rule module index

Read the matching module before the first edit. The core `AGENTS.md` overrides every entry. Read only the modules the task needs.

| Module | Read when |
|---|---|
| `rules/workflow.md` | Work larger than a couple of files, a feature, a migration, a plan, or a fix that failed twice. |
| `rules/review.md` | Reviewing a diff or PR, receiving review, or writing a PR title or description. |
| `rules/testing.md` | Writing or restructuring tests, or turning verification into an enforced gate. |
| `rules/debugging.md` | A fix failed twice, an error repeats, or a regression needs locating. |
| `rules/refactoring.md` | A dedicated refactor, cleanup, rewrite, or migration. |
| `rules/code-craft.md` | Shaping everyday code, interfaces, naming, and delivery craft. |
| `rules/code-comments.md` | Writing or reviewing comments, source headers, or function docs. |
| `rules/markdown.md` | Writing or editing Markdown or plain-text documents. |
| `rules/languages.md` | Python, shell, JavaScript, TypeScript, Go, SQL, HTML, or CSS conventions. |
| `rules/shell-scripts.md` | Writing or editing a shell script beyond a single command. |
| `rules/design-patterns.md` | Structuring a module or service, choosing a pattern, or working in a monorepo. |
| `rules/database.md` | Schema, migrations, queries, transactions, or data-access code. |
| `rules/caching.md` | Adding or reviewing a cache, or debugging stale data. |
| `rules/async-work.md` | Queues, event streams, webhooks, scheduled jobs, or batch work. |
| `rules/performance.md` | Performance-sensitive code, or a request to make something faster. |
| `rules/frontend-design.md` | Building, styling, or reviewing web UI, including internationalization. |
| `rules/web-seo.md` | Building, modifying, or auditing public web pages. |
| `rules/browser-automation.md` | Driving a live browser or testing a browser extension. |
| `rules/backend-security.md` | Server-side code, auth, database access, or a client/server trust boundary. |
| `rules/crypto.md` | Hashing, encryption, signatures, tokens, sessions, or key handling. |
| `rules/privacy.md` | Personal data, retention, deletion, analytics, or tracking. |
| `rules/resilience.md` | Cross-service calls, failure behavior, rate limits, or quotas. |
| `rules/observability.md` | Logging, health checks, metrics, alerts, shutdown, or runtime config. |
| `rules/incident-response.md` | An active incident, outage, or production degradation. |
| `rules/api.md` | API schemas, generated clients, or an HTTP API with external consumers. |
| `rules/deployment.md` | Shipping to a running environment, rollout, rollback, or infrastructure. |
| `rules/configuration-management.md` | Writing Ansible, Salt, nginx, systemd, or infrastructure configuration files. |
| `rules/build-packaging.md` | Writing a Makefile, Debian packaging, or release build files. |
| `rules/ci-cd-security.md` | CI workflows, release automation, Git hooks, or credentialed automation. |
| `rules/dependencies.md` | Adding, upgrading, or auditing third-party packages or supply-chain settings. |
| `rules/agent-operations.md` | Spawning a subagent, defining an agent, using memory, or running unattended. |
| `rules/llm-agents.md` | Calling an LLM, building an agent, exposing tools, or ingesting retrieved content. |
| `rules/commits.md` | Only when the user asks for a commit message, PR title, or branch name. Draft the text and stop. |

The core `AGENTS.md` always applies. Git writes, deployments, releases, and distribution remain forbidden even when a module describes the work.
