---
"create-x-harness": patch
"@x-harness/mcp": patch
"@x-harness/sdk": patch
---

`create-x-harness`: `--help` / `--version` now exit before any clone or setup side effect, and unknown options or arguments are rejected. Add package metadata (keywords, repository, homepage, bugs) to the CLI, SDK and MCP packages.
