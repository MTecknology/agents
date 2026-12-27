# Testing strategy

Read this when writing or restructuring tests, deciding what kind of test a change needs, or turning a verification rule into an enforced gate.

## Tests

- Placement ladder: unit tests for pure logic, transformations, and policy decisions; integration tests where systems meet (database, queue, cache, HTTP handlers) — against real infrastructure in containers where practical; E2E for a handful of business-critical paths only, never the default answer to a coverage gap.
- Mock external services only, never your own app; a test with more mocking than logic verifies the mock (shared rule with `rules/review.md`, repeated because a test author never opens the review module).
- Assert behavior, not implementation trivia: a test that breaks on a rename without a behavior change tests the wrong thing.
- A test that restates the implementation step for step passes for the same reason the code is wrong. Assert the contract the caller depends on — inputs to outputs, state before to state after — so the test can fail while the code compiles.
- Tests generated for coverage are written from the documented contract, never by reading the implementation, which turns its bugs into expected values.
- A test that deliberately pins current behavior before a refactor is a characterization test: name it as one, so nobody reads it as the specification.
- Never rebuild someone else's surface inside a unit test. Hand-written HTML standing in for a third-party page, a fixture transcribing a vendor's JSON, a fake of a browser or OS API the code drives — each pins a snapshot of a system you do not control, and the day the real one changes the product breaks while the test stays green, which is worse than no test because it reads as coverage. That coupling belongs where the real thing runs: an integration test against the actual service, an E2E run against the live page. Your own components, your own payloads and generic sentinels stay a unit concern; the line is whether the fixture imitates something outside the repository.
- A red test is not automatically a regression — diagnose before changing product code. Two recurring non-bug causes: a fixture that drifted (a hardcoded id, selector or path the upstream renamed while the scenario itself is still valid), and an environment the suite cannot reach (bot protection, a login wall, a quota) which a well-built suite turns into a skip. Confirm the cause with a throwaway probe that prints the real state instead of guessing, and when the product behaves correctly but the check still fails, suspect the test's own assumption — a hardcoded value, a coordinate space, a timing window against a cache — before the implementation (`rules/debugging.md`).
- A skip is neither a pass nor a failure: it is coverage that did not run, so a suite whose skip set moves run to run says little about the code, and a gate that counts skips is worth more than a green summary.
- A repository with no tests gets none as a side effect: adding the first test means choosing a runner, a layout, and a CI step, which is its own task to agree on, not a quiet addition to someone's bug fix. Propose it; don't ship it uninvited.
- Reversible, low-impact changes (copy edits, a config default, a log line) don't earn a test. Spend the budget where a regression would be expensive or silent.
- Test data: factories/builders for readable setup; small fixtures with clear intent; seed data owned by the test — no shared mutable state across suites.
- A flaky test is a defect: report and quarantine it visibly; never silently re-run until green and call it passing (core Verification rule — repeated here because tests are where it bites).
- Coverage is a weak signal for spotting untested areas, never a target; fewer tests with strong assertions beat high coverage with shallow checks. Budget generated tests: 3–5 focused cases per unit (valid, invalid, edge) — more only for a named risk, never padding.
- Coverage says a line ran; mutation testing says the suite noticed it changed. Where the code carries money, auth, or a parser, run one scoped mutation pass (Stryker for JS/TS, `mutmut` for Python, PIT for the JVM, `cargo-mutants`, `go-mutesting`) and fix the surviving mutants — each survivor is a line executed but unchecked. Scope it to that module: a whole-repo run costs hours and gets skimmed. Act on survivors, never on the score, and mark equivalent mutants (a rewrite that cannot change observable behavior) instead of chasing them.
- When mocking an outbound call, assert the request too, not only the canned response: an intercepted request's body/params carry the serialization bugs a mocked response hides.
- Validate API responses against a schema (the contract's own, or one written in the ecosystem's schema validator) instead of property-by-property assertions — a structural check catches the field nobody thought to assert (`rules/api.md`).
- One test runner per package: extend the incumbent, never introduce a second runner without a migration plan.
- E2E harness boots its own servers: let the test runner start the app and wait on a real readiness URL (`/healthz`) before tests — never a fixed `sleep`, and reuse an already-running server locally so the loop stays fast.
- CI-aware knobs gated on the CI environment variable: fail on a checked-in focused test, a single worker where tests share state, trace/video captured on failure, while local stays fast. A retry in CI exists only to classify a failure: a test that fails and then passes is reported as flaky, in the run summary or by failing the job, and never counted as a pass.
- Provide dummy env fallbacks in CI (a throwaway API key, a fake signing secret) so lint/typecheck/build/unit run without real secrets; real credentials gate only the jobs that truly need them.
- Deterministic pure functions (seeded RNG, no wall-clock) are the cheapest thing to unit-test — assert same input produces same output.
- Freeze time and pin the timezone wherever a test touches dates: inject a clock or use the runner's fake timers, and set `TZ=UTC` for the suite. A test that passes only in your timezone, or only before midnight, is a flake with a schedule.
- Database-backed tests isolate per test, not per suite: a transaction rolled back at teardown, or a schema/database per worker. Shared rows plus parallel workers produce failures that depend on execution order and vanish on re-run — the exact signature that gets misread as infrastructure noise.
- A bug fix ships with a test that fails without the fix and passes with it — run it both ways and report both (core Verification rule). A regression test that was green on its very first run has proven nothing yet.
- A "ready for load" or latency claim needs a load test at realistic concurrency against production-like infrastructure, measuring p95/p99 — never the average. Re-run it on a schedule or in CI, not once before launch: capacity regressions arrive with ordinary commits.
- Anything that parses untrusted bytes — a parser, deserializer, codec, upload handler, protocol reader — earns a property or coverage-guided fuzz test, with the seed corpus kept with the fixtures so a found crash stays covered.
- Keep a standing hostile-input fixture set (oversized, empty, unicode and RTL, null bytes, deeply nested, duplicate keys) rather than inventing edge cases per test; a crash found by fuzzing is triaged to root cause, never deduplicated away by stack trace (`rules/backend-security.md`).

## Evidence gates

Read this when turning a verification rule into an enforced gate, when writing an instruction that must hold on every run, or when a completion claim has to survive review by someone who was not watching it being made.

- A rule that must hold on every run with zero exceptions belongs in a hook or a CI gate, not another prose line: an instruction is advisory and gets skipped under load, a gate does not. Propose the gate; adding or editing hooks and gate configs yourself stays a core Boundaries ask.
- Evidence is an artifact, not a sentence: the command, its exit code, the revision it ran against, and when it ran. Extends the core Verification gate to what the claim has to leave behind for a reader who arrives later.
- Bind the receipt to the run that produced it (commit sha, run id, attempt) and have the gate compare each field against its own context, rejecting a mismatch. A receipt carried over from an earlier run is the easiest false pass to produce and the hardest to catch in review.
- A placeholder in a required field fails the gate. One that accepts a pending marker "until the real value arrives" never fires, and the artifact ships carrying the hole it was written to document.
- Recompute every derived verdict from the fields underneath it rather than trusting the flag: where an artifact carries both a ready-state boolean and the data that decides readiness, the gate compares the two and rejects disagreement.
- Failure output is machine-parseable — one line naming the file, the reason code, and the field. Prose failures get re-diagnosed from scratch on every rerun.
- A gate that cannot run reports unavailable, never pass. A missing tool, an absent credential, or a skipped environment is a hole in coverage, and folding it into a green result ships an unchecked layer as verified.
- The gate reads the artifact at a path the run controls, not one that can be edited between the run and the check.
- Keep the human report and the machine artifact separate: the report is read once, the artifact is diffed against the next run's.
- A gate earns its place by failing first: run it against a known-bad input and watch it reject before it is allowed to pass anything. A gate green on its first run has proven nothing yet (core Verification rule, same reason as a regression test that never failed).
- Every suppression carries a reason and an expiry. An undated exception is how a real finding gets inherited as already-triaged.
- A new check over code it already fails starts from a baseline: today's findings in a tracked file, the check failing only on findings outside it. An entry whose finding is gone fails the check until it is removed, so the baseline only shrinks; adding an entry is the user's decision, never how an agent gets a new finding past the gate (core Boundaries).
- Where the gate runs in shared automation, scope its token and pin its components (`rules/ci-cd-security.md`); where it validates a schema or contract the code also depends on, generate both from the one source (`rules/api.md`).

## Book-level checks (Pragmatic Programmer, Working Effectively with Legacy Code)

- Add a regression test when a human finds a bug; run it before and after the fix.
- Improve slow, flaky, environment-dependent tests instead of normalizing skipped checks.
- Treat characterization tests as behavior pins, not specifications.
- Prefer fast, focused tests around the slice being changed; use broader tests only when they are the safest observation point.
- Test public contracts and stable APIs; do not let test convenience force shallow interfaces.
- Make the feedback path reproducible and automated.

## Test file shape

- Name test files `test_<behavior>.py` and functions `test_<action>`; group tests with shared setup in a `Test<Thing>` class with a docstring naming the requirement.
- Give each test a docstring that states the behavior, one behavior per test, and direct assertions; use `pytest.mark.parametrize` for repeated inputs and markers for user, admin, container, broken, and slow cases.
- Write shell tests as one executable per function or constant: shebang, `##` header, source the library with `$TEST_DIR`, comment each case, assert with `|| exit 1` or `&& exit 1`, then `# Complete` and `exit 0`.
