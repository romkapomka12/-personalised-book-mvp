# Notes

- Lean Factory chosen because existing GitHub, CI, Workbench and mocks cover most infrastructure; no new runtime orchestration required now.
- Markdown role profiles are portable and explicit, not automatic agents, permissions or sandbox. A fresh chat is not a separate filesystem. Single writer rule plus isolated checkout for QA/Reviewer.
- Holdout scenarios cannot be secret in this public repository; maintain them externally and execute without exposing trusted credentials. Public eval designs are not holdout tests.
- Root AGENTS.md links policy, no changes to current Studio approval or release order; PR #6 must not be modified by docs work.
- Next pilot Workspace only after both previous merges and owner scope approval. Track cost and accepted results before expanding.
