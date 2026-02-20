# GameBuilder AI — Next.js Frontend

Neon-lit game builder frontend connecting to the GameBuilder AI backend.

## Setup

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Visit http://localhost:3000

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE` | `http://localhost:8000` | REST API base URL |
| `NEXT_PUBLIC_WS_BASE` | `ws://localhost:8000` | WebSocket base URL |

## Endpoints Wired

| Endpoint | Where Used |
|---|---|
| `GET /api/settings/api-key/status` | Header dot + Settings page (every 30s) |
| `POST /api/settings/api-key` | Settings page Save button |
| `GET /api/games` | My Games page |
| `GET /api/games/{name}/play` | Game iframe in overlay |
| `POST /api/games/{name}/trigger` | Rebuild button |
| `WS /ws/build` | Builder page full Q&A flow |
| `WS /ws/status/{name}` | Rebuild status stream |

## Pages

- `/builder` — Build new games via WebSocket with Q&A chat UI
- `/apps` — Browse and play all created games
- `/settings` — Configure Gemini API key
