# Decisions

- Use the trusted built-in skill-installer with an explicit repository destination and immutable SHA. Do not install globally or execute upstream scripts.
- Keep upstream code unchanged; only append explicit-invocation policy to agents/openai.yaml, documented as an adaptation. Preserve root LICENSE/CITATION and add a provenance manifest.
- Actual Codex app-server discovery returned one enabled repo-scoped unslop and no skill errors. This is stronger evidence than directory existence; the active chat catalog/IDE picker was not independently refreshed.
- Playwright helpers/video support are optional future work. No extra dependencies installed; existing lint has one non-failing upstream unused-import warning.
