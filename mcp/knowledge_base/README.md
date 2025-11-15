# Knowledge Base MCP

Expose two tools:

1. `search_kb`: vector similarity search returning snippets.
2. `get_kb_doc`: fetch full document by ID.

Todo:

- Decide on storage (e.g., Postgres + pgvector, Pinecone, or local FAISS). For MVP, pgvector inside lead DB instance keeps infra simple.
- Build ingestion script that:
  - Watches `/kb_source` (to be created) for markdown/PDF uploads from Chuck.
  - Extracts text, creates embeddings (OpenAI or HF), stores in vector store.
- Provide CLI to refresh the index when new docs arrive.
