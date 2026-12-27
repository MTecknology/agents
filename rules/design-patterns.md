# Design patterns and architecture choice

Read this when structuring a new module or service, adding state that other code reads, wiring dependencies between modules or environments, choosing or reviewing a design pattern, naming an app architecture, or working in a monorepo.

## Patterns and module boundaries

- A pattern needs a named recurring problem. Apply one only after the simplest working code has demonstrably recurred as a problem (core coding ladder); a pattern justified by "best practice" instead of a problem is over-engineering.
- Reuse the vocabulary the codebase already speaks: identify the incumbent patterns (Repository, Active Record vs Data Mapper, Unit of Work, MVC/MVP, event bus) and stay consistent with them. A second competing pattern for the same concern is a defect even when it is "better".
- Composition over inheritance. Inheritance only for genuine is-a substitution a caller relies on; a hierarchy deeper than two levels, or a base class that exists only to share code, gets refactored to composition.
- Never implement Singleton: use a module-level instance, DI, or the platform's single-instance mechanism. The real smell is global mutable state — naming it "Singleton" doesn't fix it.
- Replace GoF machinery with the language feature that made it obsolete: first-class functions over Strategy/Command, generators over Iterator, language decorators over Decorator classes, channels/events/signals over hand-rolled Observer plumbing. A pattern class where a closure suffices is noise.
- Present a pattern decision as use-when / avoid-when with the 2–3 trade-offs that matter, and name the trade-off accepted when applying one — never justify by implementation mechanics.
- Name the code smell first, then pick the refactoring or pattern it points to — smell → refactoring → pattern, not pattern-first (`rules/refactoring.md`).
- Architecture weight matches project size, and testability decides layers: a layer earns its place by making logic reachable by a test (humble views — no domain logic in UI components). VIPER/hexagonal ceremony on a small app is a bug, not rigor.
- One interface, one implementation, no concrete second consumer on the roadmap = speculative abstraction (core YAGNI); delete it, or mark it as a deliberate, documented extension point.
- A module earns its interface by what it hides. When code outside it uses as many of its functions as stay internal, or has to learn more than 7 things, or one thing with more than 7 functions, the interface costs more than it saves: narrow it to the few operations callers need, or merge the module into its caller. A layer of pass-through wrappers that rename the call beneath them adds a name to learn and hides nothing.
- Only the owner works on its fields. Code outside a type that pushes to, indexes, mutates or calls methods on its internal field, directly or through a getter that returns it, depends on how the type stores its data: move the operation into the type as a named method (`queue.push(x)`, not `queue.items().push(x)`). Fix every outside use of the field together, from the pattern of use, not one call site at a time.
- A god object is measured in fused concerns, not lines: a long file cohesive around one hard problem is fine; a short file doing routing + persistence + rendering is not.
- Pattern advice is version-bound: check the installed major before applying framework patterns from articles or training data — e.g. pre-hooks React patterns and Vue 2 patterns are anti-patterns in the current majors (core "code against the installed version").
- Derive, never mirror: a value computable from existing state, or owned by another component, is computed or re-read where it is used. Copying it into a second local value kept in sync by an observer or an effect makes two sources of truth that disagree the moment the source changes.
- Name the coupling before accepting it: a shared data shape is cheap; temporal coupling (B works only after A ran, and nothing in the types says so) is fixed by passing A's result to B; control coupling (a flag argument choosing the behavior) means the function is two functions, so split it.
- Never introduce a dependency cycle between modules: two modules that import each other are one module in two files. Break it by extracting the shared piece or inverting one edge, at the tie with the fewest referenced items, the cheapest to cut. A cycle lives in who names whom, types and functions included, not in which file holds the code: moving a block into the parent module or a shared file leaves the same circle.
- A cycle that was already there is reported as a finding, not fixed as a side effect of the task (core Coding rule).
- Code that diverges by platform, environment or runtime diverges at the leaves: one adapter per environment, selected at the boundary, behind an interface the shared code depends on. An environment conditional inside shared logic stops that logic from being shared.
- The request shape, the domain type and the storage record become separate types once their shapes diverge: a storage entity returned straight through the API turns a schema change into an API change, and a request object passed into domain logic turns an API field into a de facto column. While all three are identical, one type is enough (core YAGNI).

Not a violation — leave these alone:

- A cache, a memoized result, a read model or a denormalized column with a named invalidation path. The derive rule targets a copy nobody owns; these have an owner (`rules/caching.md`).
- An offline copy or an unsaved draft kept on purpose, which syncs back through one documented path.
- A boolean argument that selects data rather than behavior (`includeArchived`): it is a parameter, not control coupling.
- Reading a value through a getter (a copy, plain data), or a method that forwards a call to a field: the caller depends on the value, not on how it is kept.

## Monorepos

Read this when working in a repository that holds several packages, modules or services built together, in any ecosystem (JS/TS workspaces, Cargo workspaces, Go workspaces, Gradle multi-project, uv workspaces, or equivalent).

- Declare a dependency in the package that uses it, never at the root; the root holds repository-level tooling only.
- Import another package through its public entry point, never by a deep path into its internals, which can change without notice.
- No new `shared`/`common`/`utils` dumping-ground packages: extend the package that owns the domain, or propose a named, scoped package.
- Run tasks through the repository's orchestrator or workspace commands so caching and dependency order apply; don't hand-run each package.
- A change to a published package carries the repository's release-note record (a changeset file, a changelog entry) in the same change; the release tooling skips a change that has none.
- Side-effecting tasks (migrations, seeds, deploys) are never cached, and environment files are part of the task cache key, so an environment change rebuilds instead of serving a stale result.
- Expose operations as named workspace tasks (`db:migrate`, `infra:deploy`), one discoverable entry point instead of raw tool invocations contributors must memorize.
- One lockfile at the repository root covering the whole workspace, never one per package: a per-package lockfile resolves that package's tree in isolation and silently diverges from what the root install produces (`rules/dependencies.md`).
- An import that resolves is not proof the package declares it: a package manager that hoists transitive dependencies into a shared tree makes an undeclared import work until an unrelated version bump removes the hoisted copy. Check the importing package's own manifest.
- Dependencies point one way: applications depend on packages, never the reverse, or the package can no longer be reused outside this one app.
- A package meant for more than one environment (browser, server, mobile, CLI) takes an environment-specific capability through an interface the consuming application implements, instead of importing it (the pattern and boundary rules above).

## Book-level checks (A Philosophy of Software Design)

- Use reduced complexity as the success metric: cognitive load, change amplification, hidden dependencies, temporal coupling.
- A module earns its interface by what it hides. Reject pass-through wrappers, one-caller helpers, and layers that add names without hiding knowledge.
- Design interfaces around what callers need to know. Keep storage shape, protocols, setup order, mode flags, and edge handling inside the owner.
- Pull complexity down when the lower module owns the detail.
- Combine or split by total complexity, not file size or habit.
- Make names reveal the abstraction; related operations share conventions.
- Add a pattern, layer, option, or abstraction only when it hides more complexity than it adds.
