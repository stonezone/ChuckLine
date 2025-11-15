# MCP Servers

Each directory contains a standalone MCP server aligned with the spec:

- `lead_db`: Postgres-backed storage/retrieval for leads.
- `lead_scoring`: deterministic scoring service (Python function wrapper).
- `email`: SendGrid notification sender.
- `knowledge_base`: RAG search + retrieval pipeline placeholder.

Common expectations:

- Package as Python apps using `mcp` SDK (install once connectors ready).
- Load shared settings via environment variables / `.env`.
- Include `Dockerfile` + deployment manifest per service once implementation starts.
