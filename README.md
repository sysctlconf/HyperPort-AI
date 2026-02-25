<div align="center">

<br/>

```
 ██╗  ██╗██╗   ██╗██████╗ ███████╗██████╗ ██████╗  ██████╗ ██████╗ ████████╗
 ██║  ██║╚██╗ ██╔╝██╔══██╗██╔════╝██╔══██╗██╔══██╗██╔═══██╗██╔══██╗╚══██╔══╝
 ███████║ ╚████╔╝ ██████╔╝█████╗  ██████╔╝██████╔╝██║   ██║██████╔╝   ██║   
 ██╔══██║  ╚██╔╝  ██╔═══╝ ██╔══╝  ██╔══██╗██╔═══╝ ██║   ██║██╔══██╗   ██║   
 ██║  ██║   ██║   ██║     ███████╗██║  ██║██║     ╚██████╔╝██║  ██║   ██║   
 ╚═╝  ╚═╝   ╚═╝   ╚═╝     ╚══════╝╚═╝  ╚═╝╚═╝      ╚═════╝ ╚═╝  ╚═╝   ╚═╝   
```

**Full-Stack AI Security Research Platform**

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0a84ff?style=flat-square)](LICENSE)
[![Model](https://img.shields.io/badge/Model-DeepSeek%20R1-7c3aed?style=flat-square)](#)
[![Cost](https://img.shields.io/badge/Cost-Free-16a34a?style=flat-square)](#)

</div>

---

## Overview

Hyperport is a full-stack AI-powered platform designed for offensive security research and applied cybersecurity education. It exposes a conversational interface backed by DeepSeek R1 — a state-of-the-art reasoning model — through a streaming API layer, with parallel web intelligence aggregation from six independent sources.

The system operates without usage restrictions, API keys, or billing. All AI inference is routed through [Pollinations.ai](https://text.pollinations.ai), a free, open inference gateway. The frontend communicates over Server-Sent Events for real-time, token-level streaming, delivering sub-second time-to-first-token on most queries.

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser (React 18 + Vite 5)                                    │
│                                                                  │
│  App.jsx ──── fetch SSE ──────────────────────────────────────┐ │
│              localStorage sessions                             │ │
└──────────────────────────────────────────────────────────────┬─┘ │
                                                               │   │
┌──────────────────────────────────────────────────────────────▼───┘
│  Express Backend  (server.js)                                    │
│                                                                  │
│  POST /api/chat/stream   ─── SSE proxy → Pollinations.ai        │
│  POST /api/chat          ─── blocking fallback                  │
│  POST /api/search        ─── 6 sources, parallel Promise.all   │
│  GET  /api/status        ─── health + config                    │
└──────────────────────────────────────────────────────────────────┘
         │                              │
         ▼                              ▼
   Pollinations.ai             Search APIs (parallel)
   (DeepSeek R1 / Mistral)     Google · DuckDuckGo · Wikipedia
                                HackerNews · Ahmia · DarkSearch.io
```

**Frontend** — Single-page React application using no UI library or CSS framework. All layout, animation, and interaction is implemented in plain CSS and inline styles, following Apple's Human Interface Guidelines (dark mode). Sessions are persisted client-side via `localStorage` — no backend database is required.

**Backend** — Stateless Express server that proxies AI completions and aggregates web search results. The streaming endpoint pipes Pollinations.ai's SSE response directly to the client, maintaining a persistent connection with `Transfer-Encoding: chunked`.

**AI Inference** — DeepSeek R1 is the primary model. Mistral 24B and OpenAI (gpt-4o-mini) serve as automatic fallbacks. Model selection is transparent to the user and requires no configuration.

---

## Features

| Feature | Details |
|---|---|
| Real-time streaming | Token-level SSE delivery from DeepSeek R1. Time-to-first-token is typically under 2 seconds. |
| Parallel web search | Six search sources queried simultaneously via `Promise.all`. Results are injected into the model context window. |
| Session persistence | Full conversation history serialized to `localStorage`. Survives page refreshes; no backend storage required. |
| Keyboard navigation | `Ctrl/⌘ + K` — new session. `Escape` — close modals. `Shift + Enter` — newline in input. |
| Code rendering | Code blocks parsed from markdown with language detection, line count display, and one-click copy. |
| Graceful degradation | Streaming failure automatically falls back to the blocking `/api/chat` endpoint. Model failure rotates through the fallback list. |

---

## Search Intelligence Layer

The `/api/search` endpoint dispatches queries in parallel across six sources using `Promise.allSettled`, ensuring that a timeout or failure in any single source does not block the response. Results are ranked, deduplicated, and injected into the system prompt before the model call.

| Source | Type | Authentication |
|---|---|---|
| Google (via Serper.dev) | Clearnet | Optional API key |
| DuckDuckGo | Clearnet | None |
| Wikipedia REST API | Clearnet | None |
| HackerNews Algolia API | Clearnet | None |
| Ahmia | Open-web index | None |
| DarkSearch.io | Open-web index | None |

---

## Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher
- A [Serper.dev](https://serper.dev) API key *(optional — enables Google search; all other sources work without it)*

---

## Installation

```bash
# Clone the repository
git clone https://github.com/sysctlconf/HyperPort-AI.git
cd HyperPort-AI

# Configure environment (only SERPER_API_KEY is optional)
cp backend/.env.example backend/.env

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

## Running

**Backend:**
```bash
cd backend
node server.js
```

Expected output:
```
[Hyperport] Running on       : http://localhost:5000
[Hyperport] AI Provider      : Pollinations.ai (free · no key · unlimited)
[Hyperport] Models           : deepseek-r1 → mistral → openai
[Hyperport] Google Search    : enabled
[Hyperport] Dark Web Search  : DarkSearch.io + Ahmia (clearnet)
[Hyperport] Other Sources    : Wikipedia · DuckDuckGo · HackerNews
```

**Frontend** *(separate terminal)*:
```bash
cd frontend
npm run dev
```

Navigate to [http://localhost:5173](http://localhost:5173).

---

## API Reference

### `POST /api/chat/stream`
Streaming chat completion over SSE. The client reads the response body as a `ReadableStream`, parsing each `data:` line as an OpenAI-compatible delta object.

**Request:**
```json
{
  "messages": [{ "role": "user", "content": "..." }],
  "searchContext": []
}
```

**Response:** `text/event-stream` — each event is a JSON delta following the OpenAI streaming format.

---

### `POST /api/chat`
Blocking (non-streaming) chat completion. Returns the full `choices[0].message` response. Used as a fallback when SSE is unavailable.

---

### `POST /api/search`
Dispatches a query to all enabled search sources in parallel.

**Request:**
```json
{ "query": "BloodHound Active Directory enumeration" }
```

**Response:**
```json
{
  "organic": [
    { "title": "...", "url": "...", "snippet": "...", "source": "google", "domain": "...", "favicon": "..." }
  ]
}
```

---

### `GET /api/status`
Returns current server configuration and model information.

```json
{
  "status": "online",
  "model": "pollinations/deepseek-r1",
  "search": true,
  "free": true
}
```

---

## Environment Variables

```bash
# backend/.env

# Serper.dev API key — enables Google search
# Free tier: 2,500 queries/month at serper.dev
# Without this, the remaining 5 search sources are active
SERPER_API_KEY=

# Backend HTTP port (default: 5000)
PORT=5000
```

---

## Project Structure

```
HyperPort-AI/
├── backend/
│   ├── server.js          # Express API — streaming, search, status endpoints
│   ├── .env               # Runtime secrets (excluded from version control)
│   └── .env.example       # Environment variable documentation
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Full React application (single file, ~700 lines)
│   │   ├── index.css      # Design system — typography, animations, scrollbar
│   │   └── main.jsx       # React entry point
│   ├── index.html
│   └── vite.config.js
│
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend framework | React 18 | Component model, state management |
| Build tool | Vite 5 | Hot-reload development, production bundling |
| Backend | Node.js 22, Express 5 | API server, SSE proxy, search aggregation |
| HTTP client | Axios | Backend-side API requests |
| AI inference | Pollinations.ai | Free OpenAI-compatible gateway |
| Streaming protocol | Server-Sent Events | Browser-native, unidirectional push |
| Session storage | localStorage | Client-side persistence, no backend DB |
| Typography | Inter, JetBrains Mono | System-quality text rendering |
| Styling | Vanilla CSS, inline styles | No CSS framework dependencies |

---

## Security Domain Coverage

Hyperport is capable of providing detailed technical analysis across all major offensive security disciplines, including but not limited to:

- Web application exploitation (injection classes, authentication bypass, deserialization, race conditions, business logic flaws)
- Network and infrastructure penetration (reconnaissance, enumeration, lateral movement, tunneling)
- Windows and Active Directory internals (privilege escalation, credential extraction, Kerberos attacks, Group Policy abuse)
- Binary exploitation and reverse engineering (memory corruption, ROP chains, shellcode development)
- Malware development and evasion (AV/EDR bypass, process injection, persistence mechanisms, C2 communication)
- Open-source intelligence (passive reconnaissance, metadata analysis, infrastructure mapping)
- Cloud platform security (IAM abuse, misconfiguration exploitation, SSRF-to-metadata attacks)

---

## Legal Notice

This platform is developed for **authorized security research and academic study only**. Users are responsible for ensuring all testing is conducted on systems they own or have explicit written authorization to assess. The developers assume no liability for misuse.

---

## License

Released under the [MIT License](LICENSE). See `LICENSE` for terms.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, code style expectations, and pull request guidelines.
