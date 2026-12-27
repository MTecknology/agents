# Language defaults

Read this when choosing a language convention or reviewing code against one. The project's manifest, formatter, linter, type checker, and the file's existing style refine every default here.

## All languages

- Read the manifest, lockfile, and tool configuration before choosing a version, tool, or style.
- Match the surrounding file. A repository's established convention outranks a generic default.
- Keep one formatter and one linter per repository. Do not add a second toolchain without an explicit request.
- Name the public contract. Keep types, errors, and side effects explicit at module boundaries.
- Validate input at trust boundaries. Handle errors where the code can recover; otherwise propagate them with context.
- Use the standard library and installed dependencies before adding a package. Confirm a new API in the pinned version before use.
- Keep generated files out of hand edits. Change the source and regenerate.

## Python

- Follow PEP 8. Use 4-space indentation and the project's configured line length.
- Order imports: standard library, third-party, local. Put one import per line. Avoid wildcard imports.
- Use `pathlib.Path` for paths. Use context managers for files, locks, and connections.
- Use `dataclasses` or typed classes for structured data. Never use a mutable default argument; use `None` and create the value inside.
- Use f-strings for interpolation. Use `logging` with lazy formatting in application code.
- Add type hints where the project uses them and keep them accurate. Do not add `Any` to silence a checker.
- Use `pytest` or the project's runner. Test behavior through public functions.
- Run the project's formatter, linter, type checker, and tests.

## POSIX shell

- Use `#!/bin/sh` and POSIX syntax when the project does not declare bash.
- Start with `set -eu`. Quote every expansion. Use `"$@"` for argument lists.
- Use `printf` for data, `command -v` for lookup, and `mktemp` with a `trap` for temporary files.
- Use `getopts`, a `usage()` function, and non-zero exits for misuse.
- Run ShellCheck. Give every suppression a reason beside the line.

## Bash

- Use `#!/usr/bin/env bash` only when the project declares bash.
- Start with `set -euo pipefail`. Use arrays for argument lists, `[[ ]]` for tests, `local` for function variables, `readonly` for constants, and `mapfile` for line input.
- Handle an expected non-zero exit with `if` or `|| true`. Keep the strict flags for the rest of the script.
- Use full command names in shared scripts. Read `rules/shell-scripts.md` for the full contract.

## JavaScript and TypeScript

- Use the repository's package manager and frozen installs. Do not mix package managers.
- TypeScript uses strict mode. Prefer `const`; use `let` only for reassignment. Avoid `var`.
- Use `===` and `!==`. Use `async`/`await`; return or await every promise. Do not leave floating promises.
- Type exported APIs and trust boundaries. Use `unknown` for external data and validate it before use.
- Use `node:` prefixed built-ins in Node. Prefer ESM when the manifest says so.
- Avoid `any` without a written reason. Do not use a non-null assertion to silence a checker.
- Use the project's test runner. Test public behavior and handle async failures.

## Go

- Run `gofmt` and `go vet`.
- Return errors. Wrap them with `%w` and context. Do not panic for expected failures.
- Put `context.Context` first. Respect cancellation and deadlines.
- Close resources with `defer`; check close errors where they matter.
- Define interfaces at the consumer, small and behavior-focused.
- Use table-driven tests. Avoid `init` side effects.
- Use the module path and dependency versions in `go.mod`.

## SQL

- Use explicit column lists. Avoid `SELECT *` in production code.
- Bind parameters. Never concatenate values into SQL.
- Declare `NOT NULL`, `UNIQUE`, `CHECK`, and foreign-key actions. Push invariants into the schema.
- Use timezone-aware timestamps. Use `NUMERIC` or integer minor units for money.
- Keep migrations forward-only. Use expand/contract for destructive changes.
- Read plans on production-sized data before adding an index. Read `rules/database.md` for the full contract.

## HTML and CSS

- Use semantic HTML: `header`, `nav`, `main`, `section`, `footer`. Use `button` for actions and `a` for navigation.
- Label every control. Give every image alt text. Keep heading order valid.
- Use the project's design tokens and CSS custom properties. Avoid `!important` and arbitrary values.
- Use logical properties (`inline-start`, `block-end`) for internationalization.
- Honor `prefers-reduced-motion`. Animate `transform` and `opacity` by default.
- Check keyboard focus, contrast, and touch target size. Read `rules/frontend-design.md` for the UI contract.

## Reference file shape

### Python

- Start executable scripts with `#!/usr/bin/env python3` (or the version the file needs); add the coding line in older files.
- Write the module docstring in triple single quotes: a one-line purpose, then details, configuration, or signals after a blank line.
- Group imports by origin with a short comment when more than one group exists: `# Python`, `# Project`, `# Local`.
- Put module constants and loaded-state containers after imports, then the entry function, then helpers.
- Build arguments in a `parser()` or `get_opts()` function: usage line, help formatter, `add_argument` groups separated by comments, return the parser.
- Call `parse_args()` at the entry point, put `main()` first in scripts, and guard it at the bottom.
- Name the class's job in its docstring; start each method docstring with a verb that states the return or action.
- Use `sys.exit(1)` when a script stops on a handled error; library code returns a sentinel and lets the caller decide.

### Go

- Start `main.go` with a package purpose comment; group imports by standard library and third party.
- Put flags and settings in one `var (...)` block with a `// Settings` comment.
- Define result structs before the functions that fill them; align field comments in a column.
- Put `main` first and the collection and render helpers after it; move reusable helpers to a second file such as `utils.go`.
- Write a line comment above each function: `// Return ...`, `// Check ...`, `// Run ...`.
- Use `log.Fatal` for startup failures and explicit error returns from helpers.

### JavaScript and TypeScript

- Keep behavior in small named functions; declare variables at the top of the function and comment each step.
- Keep module state limited to configuration and registries; pass data through arguments and returns.

### HTML and CSS

- Use two-space indentation and quoted attributes; write one form element per line.
- Self-close void elements (`<meta ... />`) where the file already does.
- Write CSS with a banner comment per section, one selector per block, and one property per line.

### LaTeX

- Banner the file with `%`-bordered sections for dependencies, page setup, aliases, and features.
- Use two spaces for indentation, and comment each macro with its Usage or Example.

### Naming and formatting

- Use `lower_snake_case` for files, directories, functions, variables, and configuration keys; `UPPER_SNAKE_CASE` for constants and environment variables.
- Use four spaces in Python, tabs in shell, Go, nginx, and Makefile recipes, and two spaces in YAML, HTML, CSS, JavaScript, and LaTeX.
- Separate top-level Python definitions with two blank lines and shell functions with one blank line.
- Keep lines near 80 characters; wrap call arguments with aligned indentation and put one argument or key per line when the call is long.
- End multi-line Python literals and calls with a trailing comma when the file already does.
- Prefix internal helpers with `_` in Python and shell; keep Go private names lowercase.
