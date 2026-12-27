Global Configuration
====================

This is my own attempt to make LLM useful.

``AGENTS.md`` is meant to be small and always loaded. Task-specific guidance lives
in ``rules/`` and is read on demand through ``rules/INDEX.md``. Repository-level
``AGENTS.md`` files provide additional guidance about the project itself.

**Personal Rules:**

  - Non-test secrets **NEVER** exist on
    *"LLM Devices"* (laptop/servers running agents or models)

  - Private repositories **NEVER** exist on *LLM Devices*

  - Clean code matters more than generating slop that appears to work

  - Git is the gateway into production and changes are
    **ALWAYS** off-limits to *LLM Devices*

  - LLM should hard-stop from insufficient confidence,
    before launching into rule-breaking/token-wasting routines

**OpenCode Usage**::

    git clone https://github.com/MTecknology/agents ~/.config/opencode

License & Sources
-----------------

This repository began as a limited adaptation of `silverback rules`_, created
using an LLM prompt that merged my own personal rules, along with `some rules
from various books`_. This repository carries the same MIT license as its
upstream source.

Book Rules Used (no text from books is reproduced):

  - A Philosophy of Software Design
  - Clean Code
  - The Pragmatic Programmer
  - Refactoring
  - Working Effectively with Legacy Code
  - Designing Data-Intensive Applications
  - Release It!

.. _silverback rules: https://github.com/khasky/silverback
.. _some rules from various books: https://github.com/ciembor/agent-rules-books
