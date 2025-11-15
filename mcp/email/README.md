# Email MCP

Tool: `send_agent_lead_notification`

- Auth: SendGrid API key (store in secret manager).
- Input: lead payload + importance flag.
- Output: status, provider_message_id, error.

Implementation plan:

1. Load Jinja2 templates for subject/body tailoring to Chuck (later multi-agent).
2. Call SendGrid REST API via `sendgrid-python`.
3. Log failures with minimal PII, retry with exponential backoff.
