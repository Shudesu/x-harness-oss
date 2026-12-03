---
"create-x-harness": patch
"@x-harness/mcp": patch
"@x-harness/sdk": patch
---

`create-x-harness`: `--help` / `--version` now exit before any clone or setup side effect, unknown options or arguments are rejected, and an explicit `--repo-dir` that is not a checkout now fails instead of silently using another one. Add package metadata (keywords, repository, homepage, bugs) to the CLI, SDK and MCP packages.
