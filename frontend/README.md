# ChuckLine Frontend

React + TypeScript (Vite) app that hosts:

1. **Public chat widget** – embeddable component for Chuck’s marketing site.
2. **Internal employee portal** – gated UI for drafting emails/texts and reviewing leads.

## Getting started

```bash
cd frontend
npm install   # already run once
npm run dev   # serves at http://localhost:5173
```

## Next build steps

- [ ] Implement routing (widget vs. employee portal).
- [ ] Wire `/api/chat` calls to backend FastAPI service.
- [ ] Add authentication guard for the portal route once auth provider is final.
- [ ] Create lightweight design tokens (Tailwind or CSS vars) tuned for Chuck.

This directory stays framework-agnostic so additional agents can be themed via config JSON.
