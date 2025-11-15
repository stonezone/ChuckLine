from fastapi import FastAPI
from pydantic import BaseModel
from typing import Any, Dict
import os

app = FastAPI(title="ChuckLine Backend API")


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None
    source: str = "web"


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    metadata: Dict[str, Any] = {}


@app.get("/health")
async def health_check() -> Dict[str, str]:
    return {"status": "ok", "env": os.getenv("ENVIRONMENT", "dev")}


@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest) -> ChatResponse:
    # Placeholder: real implementation will call Codex orchestration via MCP
    reply = (
        "Thanks for your message! Our AI assistant is still warming up. "
        "Chuck will reach out soon."
    )
    session_id = payload.session_id or "session-placeholder"
    return ChatResponse(reply=reply, session_id=session_id)
