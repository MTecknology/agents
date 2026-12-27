# Build and packaging files

Read this when writing a Makefile, Debian packaging, or release build files.

## Makefiles

- Start with `#!/usr/bin/make -f` and a header naming the project and usage.
- Use `?=` for values a caller overrides.
- Put a comment above each target and use pattern rules for families of targets.
- Use tabs for recipe lines.
- Declare `.PHONY` targets and provide a `clean` target.

## Debian packaging

- Write `debian/control` in field order: Source, Section, Priority, Maintainer, Build-Depends, Standards-Version, Homepage, Vcs-*, Package, Architecture, Depends, Description.
- Use a DEP-5 copyright file.
- Keep `debian/rules` minimal and declare the source format in `debian/source/format`.
- Write the changelog in the standard package, version, urgency, changes, and maintainer format.
