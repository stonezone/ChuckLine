# Backend Service (FastAPI)

Lightweight HTTP service that fronts the Codex orchestration. Responsibilities:

- Receive chat requests from public widget / employee portal (`/api/chat`).
- Proxy calls to Codex + MCP tools (to be implemented).
- Host auxiliary endpoints (`/api/stt`, `/api/tts`, `/api/leads`, etc.) as needed.
- Provide health probe for deployment targets.

## Local setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Environment variables (see project spec for full list) should be stored in `.env` or your secret manager.
