# EdgeCoach (`cf_ai_edgecoach`)

A stateful AI technical interview coach built natively on Cloudflare. Users pick a topic (e.g., *System Design*, *JavaScript*, or *Cloudflare Workers*) and practice via chat—EdgeCoach grades each answer, highlights a key nuance, remembers weak spots across turns, and follows up with the next question.

- **Live Demo:** `https://cf-ai-edgecoach.<your-subdomain>.workers.dev`
- **Repository:** `https://github.com/pritam825/cf_ai_edgecoach`
- **AI Prompt History:** See [`PROMPTS.md`](./PROMPTS.md)

## Architecture (Assignment Requirements)

| Requirement | Cloudflare Component | Implementation |
| :--- | :--- | :--- |
| **LLM** | Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) | Native `env.AI.run(...)` binding inside the Worker—no external API keys required |
| **Workflow / Coordination** | Durable Objects (`CoachSession`) | Coordinates turn-by-turn evaluation, bounded context windowing (last 12 messages), and LLM calls per session |
| **User Input (Chat)** | Static Assets (`public/index.html`) | Clean single-page chat UI served directly by the Worker with per-session IDs |
| **Memory / State** | Durable Object Storage (`ctx.storage`) | SQLite-backed Durable Object storage (`new_sqlite_classes`) persists conversation history per session ID across refreshes; supports reset via `DELETE /api/chat` |

## Project Structure

```text
.
├── public/
│   └── index.html        # Single-page chat UI (localStorage session ID + Reset)
├── src/
│   └── index.ts          # Worker router + CoachSession Durable Object
├── wrangler.toml         # Workers AI, Assets, and SQLite Durable Object config
├── PROMPTS.md            # AI-assisted coding prompt history
└── README.md