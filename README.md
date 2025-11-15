# ChuckLine

Workspace for the Chuck Harlan AI assistant (Codex + MCP).

## Structure

- `real_estate_codex_mcp_project_spec_v2.md` – authoritative spec.
- `CHUCK_TODO.md` – owner deliverables list.
- `backend/` – FastAPI service skeleton.
- `mcp/` – MCP server placeholders (lead DB, scoring, email, knowledge base).
- `frontend/` – React + Vite app for chat widget and internal portal.

## Next engineering tasks

1. Implement MCP servers once the SendGrid/Postgres/Calendly credentials are available.
2. Hook backend `/api/chat` to Codex orchestration and MCP invocations.
3. Build frontend widget + portal flows and point them at the backend.
4. Add deployment manifests for AWS/Azure targets.

See the spec for environment variables, scoring rules, and KB requirements.
