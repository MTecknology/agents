# Shell scripts

Read this when writing or editing a shell script — bash/sh or PowerShell — anything beyond a single command.

- Bash starts with `set -euo pipefail`. Handle the known escape hatches (`|| true`, `if cmd; then`) where a non-zero exit is legitimate, instead of dropping the flags for the whole script.
- Quote every expansion: `"$var"`, `"$@"`, `"$(cmd)"`. Unquoted expansion is word-splitting and globbing — the classic path-with-spaces bug.
- Build argument lists in arrays, not concatenated strings, which reintroduces the same splitting bug.
- Temp files come from `mktemp` and die in `trap 'rm -rf "$tmp"' EXIT` — cleanup that also runs on error and interrupt, not just the happy path.
- A script with options gets `getopts`, a `usage()` printed on `-h` and on bad input, and a non-zero exit on misuse; exit codes are the script's API.
- `printf` over `echo` for data (`echo` mangles `-n` and backslashes, and varies by shell); `command -v` over `which`; `[[ ]]` over `[ ]` in bash — and if the shebang says `#!/bin/sh`, no bashisms at all.
- Run ShellCheck on every script; a suppressed finding carries its per-line `# shellcheck disable=SCnnnn` with the reason beside it.
- A script that mutates shared state is idempotent on re-run (guard completed steps), and grows a `--dry-run` flag once it deletes or provisions; the core Boundaries ask-first rule for destructive commands applies to scripts the same as to typed commands.
- A script runs where nobody answers a prompt: every command in it gets its non-interactive flag, and a command that still prompts fails the script. Repeated from the core Scope rule because a prompt in CI hangs until the job timeout instead of failing.
- A script whose output a later step reads or diffs produces the same bytes on unchanged input: sorted ordering, no timestamps or absolute paths (`rules/api.md` for generated code).
- PowerShell starts with `Set-StrictMode -Version Latest` and `$ErrorActionPreference = 'Stop'` — and still checks `$LASTEXITCODE` after native executables, which `Stop` does not cover.
- PowerShell scripts use full cmdlet names (no `ls`/`%`/`?` aliases) and a typed `param()` block over positional `$args`; destructive cmdlets get `-Confirm:$false` only when the script has already obtained its confirmation.
- No credentials inline — reference `$env:`/a secret manager (core Security rule); generated scripts get the same review and verification gate as any other code.

## Script shape

- Use `#!/bin/sh` for portable scripts and `#!/bin/bash` only when arrays, `[[`, or process substitution are needed.
- Open with a `##` header naming the purpose, requirements, critical order, and environment variables the script reads.
- Put `set -e` or `set -x` directly after the header when the script uses it.
- Put `main` first; it calls `parse_options`, `safety_checks`, `lock acquire`, the action functions, then cleanup.
- Follow with `show_usage`, `parse_options`, `safety_checks`, action functions, and shared helpers.
- Set defaults as `export VAR="${VAR:-default}"`, parse flags with `getopts`, and document that arguments override environment, which overrides defaults.
- Write help as a quoted heredoc with Usage, Options, Defaults or Environment Variables, and Examples.
- Declare `local` variables in functions and prefix internal variables with `_`.
- Append shared helper code under a `## Copied from ... ##` banner so its origin stays visible.
- End with `main "$@"`.
- Format script errors as `*** CRITICAL: ... ***` and shell levels as `*** DEBUG/INFO/WARN/ERROR: ... ***`.
- Return `0` or `1` from helpers and let the caller act on failure with `|| die` or `|| return 1`.
- Document shell functions with `##` blocks containing `Usage:`, `Returns:`, `Exports:`, `Defaults:`, and one example.
