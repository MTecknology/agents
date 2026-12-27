# Code craft

Read this when shaping everyday code, reviewing a diff for readability, or deciding how much design a change earns. Use it with `rules/design-patterns.md`, `rules/refactoring.md`, and `rules/code-comments.md`.

## Reference shape

Generated files share one structural shape. Language and artifact details live in the matching module: `rules/languages.md`, `rules/shell-scripts.md`, `rules/testing.md`, `rules/markdown.md`, `rules/frontend-design.md`, `rules/configuration-management.md`, `rules/build-packaging.md`, and `rules/ci-cd-security.md`.

- Give each file one purpose, sized to that purpose, with a header naming it.
- Read top to bottom: header, imports or dependencies, constants and defaults, entry function, public helpers, private helpers, kickoff.
- Put the entry function first and the kickoff last.
- Put private helpers after public functions.
- Split a file by role into helper modules before it outgrows one reading.
- Use `lower_snake_case` for files, directories, functions, variables, and configuration keys; `UPPER_SNAKE_CASE` for constants and environment variables.
- Give every function one job that its name states: check, load, parse, build, render, write, run, extract, or wipe.
- Shape a function as input validation, the action, then a return; log side effects where they happen.
- Pass inputs as arguments and return results; reserve module state for configuration, registries, caches, and framework objects.
- Return plain values: a bool for predicates, a value or default for getters, a dict for records, a list for sequences, a tuple for fixed pairs, and `None` or `False` for a handled failure.
- Put constants and registries at the top of the module and keep them as plain dicts, lists, and tuples.
- Dispatch through a mapping or registry, and loop over sorted keys when output order matters.
- Use dynamic import to load a pluggable module by its configured name.
- Use classes only for stateful resources and framework extension; order each class as docstring, attributes, initializer, public methods, private methods.
- Keep globals named and few: `loaded_*` for registries and configuration, module constants for fixed values; reach them through functions.
- Validate inputs at the start of a function and name the failing value or path.
- Raise an exception for an impossible state, a broken contract, or a missing required dependency.
- Log at warning or critical and return a sentinel for an expected failure in library code.
- Release resources on both success and failure paths.
- Prefix internal helpers with `_` where the language supports it.
- Apply artifact-specific layout from the matching module: language defaults, shell scripts, tests, documentation, UI, configuration, build and packaging, and CI.

## Design for the reader

- Reduced complexity is the success metric: cognitive load, change amplification, hidden dependencies, and temporal coupling.
- A module earns its interface by what it hides. Reject pass-through wrappers, one-caller helpers, and layers that add names without hiding knowledge.
- Design interfaces around what callers need to know. Keep storage shape, protocols, setup order, mode flags, and edge handling inside the owner.
- Write for local reasoning. A reader should follow the path without reconstructing hidden state, wide jumps, or naming trivia.
- Use precise names and one term per concept. Rename code when the vocabulary hides intent.
- Keep functions focused and at one level of abstraction. Keep parameters few and meaningful. Avoid boolean flags and output parameters.
- Separate commands from queries. Make mutation and side effects visible.
- Keep the happy path readable. Isolate validation, error handling, and cleanup. Prefer explicit optionality or typed results over null-like sentinel flow.
- Expose behavior rather than raw representation. Keep construction, framework, persistence, transaction, security, and vendor details outside business behavior.
- Keep one authoritative representation for each system fact. Derive, generate, or validate the copies.
- Preserve orthogonality: keep components independent, responsibilities non-overlapping, and interfaces narrow. Separate policy from mechanism and data from presentation.
- Keep volatile choices reversible. Do not hard-code vendors, platforms, databases, deployment environments, or policies before evidence justifies the commitment.
- Use domain vocabulary and small domain languages when they make rules clearer to the people who validate or change them.
- Comments carry rationale, constraints, warnings, and external contracts. They never narrate code or compensate for a poor name or a confusing interface.

## Delivery craft

- Start risky work with a thin end-to-end tracer bullet. Validate the architecture, integration, and assumptions before filling in breadth.
- Treat a prototype as a learning tool. State what it proves, what it leaves unproven, and whether to harden or discard it.
- Work in small, reversible increments. Automate repeated, error-prone, easy-to-forget work. Keep builds, tests, setup, and validation reproducible.
- Shorten feedback loops with relevant tests, automated checks, and visible failures.
- Own the outcome. Surface tradeoffs, risks, and uncertainty instead of blaming tools, defaults, or schedule pressure.
- Leave the touched area better at low cost. Fix small quality decay or contain it visibly before it becomes normal.
- Make contracts, assumptions, invariants, responsibilities, and caller obligations explicit and close to the abstraction they protect.
- Distinguish programmer errors, contract violations, impossible states, expected domain failures, retryable failures, recoverable failures, and permanent failures. Preserve diagnostic context and fail inside the boundary that prevents wider collapse.
- Treat resource ownership as a contract. Release every acquired allocation, handle, lock, or resource on success and failure paths, in reverse acquisition order.
- Treat shared mutable state, ambient context, globals, temporal coupling, and asynchronous complexity as costs that must earn themselves and be made visible.
- Prefer inspectable plain text, open formats, scripts, explicit serialization, and version-aware configuration when longevity, diffability, automation, migration, or interoperability matter.
- Use tooling for correctness and speed. Understand generated code, specifications, and tool output before relying on them.
- Debug from reproduced facts. Observe, isolate, explain, fix, and verify before guessing or blaming a compiler, operating system, library, or vendor.
- Break work into small deliverables with honest uncertainty, visible risk, and estimates that feedback can correct.

## Checklist

- Did the change reduce the effort required to understand, modify, verify, and extend the system?
- Does every interface element, wrapper, layer, helper, option, and name hide enough complexity to justify its existence?
- Are important decisions localized, dependencies visible, caller constraints documented, and mutable internals protected?
- Did common cases become automatic while rare controls, special cases, performance tricks, and exception details stayed out of the common path?
- Are names precise and consistent, comments current and non-duplicative, and conventions followed unless new information justified a change?
- Is the happy path clear, mutation explicit, error handling visible, and cleanup guaranteed?
- Is each system fact owned once and derived elsewhere?
- Did tests protect the changed behavior or contract, and did I run them?
