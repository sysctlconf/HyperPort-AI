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

### **Unrestricted AI Security Research Terminal**
*Powered by DeepSeek R1 · 100% Free · No Limits*

<br/>

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-0a84ff?style=flat-square)](LICENSE)
[![Free](https://img.shields.io/badge/Cost-Free%20Forever-30d158?style=flat-square)](#)
[![Model](https://img.shields.io/badge/AI-DeepSeek%20R1-bf5af2?style=flat-square)](#)

<br/>

> **Hyperport** is a full-stack AI assistant built for offensive security researchers, penetration testers, and CTF players.  
> It answers every question — from exploit development to malware engineering — with zero restrictions, no API keys, and no usage limits.

<br/>

</div>

---

## ⚡ What Makes Hyperport Different

<table>
<tr>
<td width="33%" align="center">
  
**🧠 DeepSeek R1**  
State-of-the-art reasoning model with deep technical knowledge in exploitation, malware, OSINT, and post-exploitation.

</td>
<td width="33%" align="center">

**🆓 Truly Free**  
Powered by [Pollinations.ai](https://text.pollinations.ai) — no API key, no account, no billing. Works for every user, forever.

</td>
<td width="33%" align="center">

**⚡ Real-Time Streaming**  
Responses appear word-by-word instantly using Server-Sent Events. No waiting for the full answer.

</td>
</tr>
<tr>
<td align="center">

**🌐 6 Search Sources**  
Google · Wikipedia · DuckDuckGo · HackerNews · Ahmia · DarkSearch.io — clearnet and dark web, all in parallel.

</td>
<td align="center">

**🎨 Apple-style UI**  
SF Pro fonts, frosted glass panels, iMessage-style bubbles, macOS traffic lights, and silky animations.

</td>
<td align="center">

**💾 Persistent Sessions**  
All conversations saved to localStorage. Your history survives page refreshes, no backend DB required.

</td>
</tr>
</table>

---

## 🖥️ Screenshots

<div align="center">

> **Chat Interface** — iMessage-style bubbles, streaming responses, DeepSeek R1 badge

```
┌──────────────────────────────────────────────────────────────────┐
│  ⬤⬤⬤  Hyperport AI                            🟡🟡🟢         │
├──────────────────────────────────────────────────────────────────┤
│  🔌 Hyperport  Security Research AI                              │
│  ─────────────────────────────────────────────                   │
│  + New chat                                    ⌘K               │
│                                                                  │
│  Recent                                                          │
│  ▶ Python async port scanner                                     │
│  ▶ AD Kerberoasting walkthrough                                  │
│  ▶ AWS SSRF metadata exfiltration                                │
│                                                                  │
│  ─────────────────────────────────────────────                   │
│  ● Backend: online  ● AI: DeepSeek R1  ● Free                   │
│  ⚙ Settings                                                      │
└──────────────────────────────────────────────────────────────────┘
```

</div>

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version |
|---|---|
| [Node.js](https://nodejs.org/) | 18 or higher |
| npm | 9 or higher |
| [Serper.dev](https://serper.dev/) key | Optional (Google search only) |

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/sysctlconf/HyperPort-AI.git
cd hyperport

# 2. Configure the backend
cp backend/.env.example backend/.env
# Edit backend/.env — only needed if you want Google search

# 3. Install backend dependencies
cd backend && npm install

# 4. Install frontend dependencies
cd ../frontend && npm install
```

### Running

**Terminal 1 — Backend:**
```bash
cd backend
node server.js
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** ✅

---

## 🏗️ Architecture

```
hyperport/
├── backend/
│   ├── server.js          # Express API server
│   │   ├── /api/chat      # Standard AI completion
│   │   ├── /api/chat/stream  # SSE streaming (word-by-word)
│   │   ├── /api/search    # Parallel multi-source search
│   │   └── /api/status    # Health + config check
│   ├── .env               # Secret config (not committed)
│   └── .env.example       # Template
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Full single-file React app
│   │   ├── index.css      # Design system + animations
│   │   └── main.jsx       # Entry point
│   ├── index.html         # HTML shell
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🤖 AI Stack

| Layer | Provider | Model | Cost |
|---|---|---|---|
| Primary | Pollinations.ai | DeepSeek R1 | **Free** |
| Fallback 1 | Pollinations.ai | Mistral 24B | **Free** |
| Fallback 2 | Pollinations.ai | OpenAI GPT-4o-mini | **Free** |

All via [Pollinations.ai](https://text.pollinations.ai) — no keys, no rate limits.

---

## 🔍 Search Sources

| Source | Type | Requires Key |
|---|---|---|
| Google | Clearnet | `SERPER_API_KEY` (optional) |
| DuckDuckGo | Clearnet | No |
| Wikipedia | Clearnet | No |
| HackerNews | Clearnet | No |
| Ahmia | Dark web index (clearnet) | No |
| DarkSearch.io | Dark web index (clearnet) | No |

All 6 sources are queried **in parallel** when web search is toggled on.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `⌘K` / `Ctrl+K` | Start new chat |
| `Escape` | Close settings / modals |

---

## 📡 API Reference

### `POST /api/chat`
Standard blocking chat completion.

```json
{
  "messages": [{ "role": "user", "content": "How do I exploit CVE-2021-44228?" }],
  "searchContext": []
}
```

### `POST /api/chat/stream`
Streaming SSE endpoint — returns Server-Sent Events.

```js
const resp = await fetch('/api/chat/stream', { method: 'POST', body: JSON.stringify({ messages }) });
const reader = resp.body.getReader();
// Read chunks... each is a delta token
```

### `POST /api/search`
Searches all 6 sources in parallel.

```json
{ "query": "BloodHound active directory" }
```

### `GET /api/status`
```json
{
  "status": "online",
  "model": "pollinations/deepseek-r1",
  "search": true,
  "free": true
}
```

---

## 🔐 Security Topics Covered

```
Penetration Testing    →  Web, Network, Binary, Mobile, Wireless, Cloud
Exploitation           →  SQLi, XSS, SSRF, RCE, XXE, IDOR, LFI/RFI, deserialization
Post-Exploitation      →  Priv-esc, lateral movement, persistence, C2 frameworks
Active Directory       →  BloodHound, Mimikatz, Kerberoasting, DCSync, Pass-the-Hash
Malware Engineering    →  Reverse shells, RATs, keyloggers, AV/EDR/sandbox evasion
OSINT                  →  Username hunting, email intel, Shodan, Google dorks
Social Engineering     →  Phishing kits, pretexting, SMS/email spoofing
Cloud Security         →  AWS/GCP/Azure IAM abuse, S3 enum, SSRF → metadata
Tools                  →  Metasploit, Burp Suite, Nmap, Ghidra, impacket, CrackMapExec
```

---

## 🛠️ Tech Stack

| | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, Pure CSS (no framework) |
| **Backend** | Node.js, Express 5, Axios |
| **AI** | Pollinations.ai (DeepSeek R1 / Mistral / GPT-4o-mini) |
| **Streaming** | Server-Sent Events (SSE) |
| **Search** | Serper.dev, DuckDuckGo, Wikipedia API, HackerNews, Ahmia, DarkSearch.io |
| **Storage** | localStorage (client-side, zero backend DB) |
| **Typography** | Inter, JetBrains Mono (Google Fonts) |
| **Design** | Apple Human Interface Guidelines — dark mode |

---

## 📦 Environment Variables

```bash
# backend/.env

# Optional: Enables Google search via Serper.dev (free tier available)
# Without this, 5 other search sources still work perfectly
SERPER_API_KEY=your_key_here

# Optional: Change backend port (default: 5000)
PORT=5000
```

---

## 🤝 Contributing

1. Fork this repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## ⚠️ Legal Disclaimer

Hyperport is designed for **educational and authorized security research only**.  
Only test systems you own or have **explicit written permission** to test.  
The authors are **not liable** for any misuse or damage caused by this tool.  
Use responsibly. Know your local laws.

---

## 📄 License

```
MIT License — Copyright © 2026 Hyperport Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software to deal in the Software without restriction, including the
rights to use, copy, modify, merge, publish, distribute, sublicense, or sell
copies of the Software.
```

---

<div align="center">

**Built with 💙 for the security research community**

[![Star this repo](https://img.shields.io/github/stars/sysctlconf/HyperPort-AI?style=social)](https://github.com/sysctlconf/HyperPort-AI)

</div>
