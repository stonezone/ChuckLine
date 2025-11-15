# Lead DB MCP

Responsibilities:

- Expose `store_lead`, `get_lead_by_id`, and `list_recent_leads` tools.
- Connect to Postgres using the connection string provided once the database is ready.
- Enforce schema defined in `real_estate_codex_mcp_project_spec_v2.md`.

Implementation notes:

- Use async driver (psycopg3) and dependency-injected connection pool.
- Add basic validation + logging hooks so Codex can debug tool failures.
