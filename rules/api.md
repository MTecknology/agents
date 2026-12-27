# API contracts and public API design

Read this when the repo has a machine-readable API schema, generated clients, or an HTTP API that external clients consume.

## Contracts and generated clients

- The schema is the source of truth: change the spec, re-run codegen. Never hand-edit generated files — they are build output and the next run overwrites them.
- Before hand-writing a DTO or request/response type, look for an existing contract package or your ecosystem's schema-to-client generator; duplicating shapes by hand is how client and server drift.
- Schema change → regenerate in the same change and fix all consumers; a stale generated client compiles but lies.
- Generated output is deterministic: sorted keys and ids, no timestamps, absolute paths or machine names, so regenerating unchanged input is a byte-identical no-op. CI regenerates and fails on `git diff --exit-code`; a diff there is a generator defect or a stale commit, never churn to commit.
- The error envelope is part of the contract: clients parse the documented shape (`code`, `message`, `request_id`) in one shared helper, not per endpoint — parsing it in several places is how the shape drifts.
- Generate the schema from the route/handler definitions and treat it as the single source of truth; export it in CI (a headless script that boots the app and writes the spec) to feed downstream SDK/client generation.
- The response shape is part of the contract: define and serialize responses through the schema so undocumented internal fields never ship (`rules/backend-security.md`).
- gRPC/protobuf and GraphQL SDL are contracts under the same rules: the schema file is the source of truth, clients are generated, and a field removal or type change is a public API change.
- Gate breaking changes mechanically: run a schema diff in CI against the released spec (`buf breaking` for protobuf, oasdiff for OpenAPI) and fail the build on a breaking diff unless the version bumps.
- With two or more independent consumers, add consumer-driven contract tests (Pact or a schema-based equivalent): provider CI verifies recorded consumer expectations, catching removals consumers actually rely on before deploy orders collide.
- Contract changes are public API changes — the core "Ask first" rule applies. The next section covers versioning, pagination, and deprecation.

## Public API design

Read this when designing or evolving an HTTP API that external clients consume: versioning, pagination, idempotency, concurrency, deprecation. The schema and generated-client rules are above.

- Version in the URL path (`/v1`, `/v2`) as independent route trees with their own schemas. Additive changes go in place; a breaking change only ever creates a new version — an existing version's response shape never changes under clients.
- Publish a breaking-vs-non-breaking taxonomy so consumers know what's safe: adding a field or optional param is non-breaking; removing/renaming a field, tightening validation, or changing a type is breaking.
- Evolve by layering, never by forced migration: a redesigned abstraction ships as a new version or resource beside the old one, and existing integrations keep working until their owners move — migration is announced through the deprecation lifecycle below, never imposed by an in-place change.
- Paginate with opaque cursors, not offset: base64url-encode the `(sort_key, id)` tuple over a covering index — stable under concurrent inserts, no skipped or duplicated rows. Return a `{ object: "list", data, has_more, next_cursor }` envelope.
- Idempotency for unsafe methods: accept an `Idempotency-Key`, store the first response keyed by it, replay the stored response on repeat, and 409 if the same key arrives with a different body. Never cache a 5xx (it must stay retryable).
- Optimistic concurrency with ETags: return a weak ETag; honor `If-None-Match` → 304 on reads and `If-Match` → 409 `version_mismatch` on writes, returning the current version so the client can rebase.
- Response caching is explicit, never accidental: `Cache-Control: no-store` for authenticated or personalized responses; cacheable GETs declare `public, max-age` for browsers plus `s-maxage` for the CDN, with `stale-while-revalidate` where brief staleness is acceptable. `Vary` names every request header that changes the response. Plan CDN invalidation (purge key or short TTL) when the endpoint is designed — a cached response you cannot purge is a bug with a timer.
- Stable error envelope across the whole API (RFC 9457 `type`/`title`/`status`/`detail`, or a `{ code, message, request_id }` shape) parsed by one shared client helper.
- Rate-limit headers so clients self-throttle: `Retry-After` on 429 always, plus quota headers — the de-facto `X-RateLimit-Limit`/`-Remaining`/`-Reset` triple or the IETF draft's `RateLimit`/`RateLimit-Policy` pair (still a draft; its field names have changed across revisions — pick one scheme and document it). Key limits by API key, then IP.
- Deprecation lifecycle by header: `Deprecation` + `Sunset` + `Link rel="successor-version"`, a minimum removal window (commonly 12 months), then `410 Gone`. Announce; don't silently break.
- Authentication and scopes are part of the published contract: name the scheme (API key, OAuth 2 bearer, mTLS), define scopes as verbs over resource families, and on denial return 403 naming the scope that was missing. A credential that can do everything is not a scope model (`rules/backend-security.md`).
- Outbound webhooks are a public surface of this API, not an implementation detail — subscription management, signed payloads, redelivery, and payload versioning carry the same contract discipline as endpoints (`rules/async-work.md`).
- Every resource response carries a type discriminator and a stable, sortable id (prefixed ULID / `obj_...`) so clients can route polymorphic payloads.
- Work that outlives the request returns 202 with an operation resource the client polls (a status URL in the response, a `Retry-After` hint) until it reaches a terminal state, in the same envelope, id scheme and error shape as every other resource. One operations endpoint serves the whole API: no bespoke status shape per feature, and no connection held open in hope.
- A new custom header or parameter gets a plain, specific name without an `X-` prefix (RFC 6648): the prefix never comes off once a client depends on it. Existing `X-` names stay as they are.
