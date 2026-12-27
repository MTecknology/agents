# Cross-service resilience and rate limiting

Read this when a service calls other services, when deciding failure behavior under a slow or dead dependency, or when designing a rate limiter or quota.

## Calls between services

- A timeout alone is not resilience. Every synchronous cross-service call gets an explicit timeout, a circuit breaker, and a named fallback — cached value, default, degraded feature, or a clean fast failure surfaced to the caller.
- Retry only transient failures (timeouts, 5xx, connection resets) with jittered backoff and a capped total budget — never 4xx, never unbounded (`rules/backend-security.md` for the outbound retry contract). The circuit breaker is what stops retrying a persistently dead dependency.
- Retrying a non-idempotent call requires an idempotency key; without one a retry is a duplicate side-effect, not resilience.
- A timeout is a budget, not a per-hop constant: the caller's remaining deadline travels with the request (propagated header or context), and each hop uses the smaller of its own limit and what's left — three sequential 5s calls under a 5s edge timeout keep working on requests the client already abandoned.
- A distributed lock or lease expires while its holder still runs (GC pause, network stall): correctness requires a fencing token — a monotonically increasing number the protected resource itself checks — otherwise the lock is advisory. A TTL-based lock without fencing (`SETNX`/Redlock-style) protects efficiency, not correctness.
- Shed load at the edge under aggregate overload: reject early (429/503 with `Retry-After`) while the process still has headroom, keeping health checks and critical traffic ahead of the rest — a service that accepts everything degrades everything (the rate-limiting rules below for per-client limits).
- Cross-service consistency is a saga: local transactions plus compensating actions. Never a distributed transaction/2PC across service boundaries, where a coordinator failure leaves every participant holding its locks.
- Multi-step workflows run in a state machine/orchestrator with explicit per-step compensation — not chained calls inside one request handler, where step 3's failure leaves steps 1–2 committed and invisible.
- Database-per-service is a boundary, not a suggestion: never query or report from another service's tables — a direct read couples you to a schema you don't control. Cross-service reads go through its API, a CQRS read model, or consumed events.
- Put a queue between a bursty producer and a rate-limited consumer (load leveling) before scaling either side; scale consumers on queue depth.
- Autoscale on the signal that actually saturates: queue depth or consumer lag for workers, in-flight requests or a latency percentile for services, CPU only when CPU is the real ceiling.
- Every queue is bounded with a declared overflow policy — backpressure (pull), drop, or throttle. An unbounded in-memory queue is a deferred crash. Broker-side delivery, DLQ, and idempotent-consumer rules: `rules/async-work.md`.
- Bulkhead: isolate connection pools and concurrency limits per downstream dependency, so one slow dependency saturates its own pool instead of the shared one.
- A shared internal library that couples services (shared domain models, shared DB-access helpers) version-locks its consumers into deploying together — share contracts and truly stable primitives, duplicate the rest.
- Correlation id on every request and message end to end, so one id reconstructs a request's path across services (`rules/observability.md`).
- Never order cross-node events by wall-clock timestamps, which drift between nodes and misorder events; use sequence numbers or per-key serial processing (`rules/async-work.md`).

## Rate limiting and quotas

Read this when designing or reviewing a rate limiter, quota, or capacity control — the algorithm, where the counter lives, and what happens when the limiter itself fails.

- Pick the algorithm by traffic shape: token bucket permits controlled bursts (public APIs); leaky bucket smooths to a constant processing rate; fixed window is simplest but admits 2× the limit at window boundaries; sliding-window counter fixes the boundary at near-fixed-window cost — the usual default.
- The counter lives where the instances are: an in-process counter multiplies the effective limit by the replica count. A fleet needs a shared store with atomic increment-and-expire; per-instance counting is valid only when the limit itself is per-instance (protecting one process's event loop).
- Decide fail-open vs fail-closed per endpoint class before the limiter's store first goes down: auth, checkout, and abuse-prone endpoints fail closed; general read traffic fails open. The library's implicit default is the wrong choice for at least one of those classes.
- Key limits by what they protect against: per-credential for quota, per-IP for unauthenticated abuse, per-tenant for fairness. One global limit lets a single tenant starve the rest; per-IP alone blocks a NAT'd office and waves through a botnet.
- Return the contract, not just the refusal: 429 with `Retry-After` and quota headers so clients self-throttle (`rules/api.md`); log limit hits with their key so abuse is distinguishable from a broken client.
- Rate limiting is not load shedding: limits enforce per-client policy; shedding protects the whole process under aggregate overload (the load-shedding rule above). A thousand clients each under their limit still melt an underscaled backend — you need both.
- When limits keep tripping on legitimate load, fix capacity in order — measure, then index/cache/replica before sharding (`rules/database.md`, `rules/caching.md`); raising the limit without capacity work moves the failure downstream.

## Book-level checks (Designing Data-Intensive Applications, Release It!)

- Assume every dependency can fail slowly, partially, or for a long time.
- Set explicit timeouts; retry only safe operations with a bounded budget and jitter.
- Isolate failures with circuit breakers, bulkheads, and separate pools.
- Bound every queue, buffer, pool, cache, and result set; define the full behavior.
- Validate external responses before they affect state.
- Make startup, readiness, shutdown, and operational controls fail safely and observably.
- Design overload behavior with backpressure, load shedding, and capacity reserved for critical traffic.
- Keep each service's data behind its own boundary; cross-service reads go through an API, a read model, or events.
- Treat a cross-service write as a saga with compensating actions; a distributed transaction across service boundaries is a failure mode.
- Protect a lease with a fencing token, and bound every queue with a declared overflow policy.
