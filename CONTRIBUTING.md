# Contributing to Hyperport

Thank you for your interest in contributing! Here's how to get involved.

## 🛠️ Development Setup

```bash
git clone https://github.com/sysctlconf/HyperPort-AI.git
cd HyperPort-AI

# Backend
cd backend && npm install
cp .env.example .env
node server.js

# Frontend (new terminal)
cd frontend && npm install
npm run dev
```

## 📋 Contribution Areas

| Area | Description |
|---|---|
| **New search sources** | Add new free search APIs to `server.js` |
| **UI improvements** | Refine the Apple-style design in `App.jsx` and `index.css` |
| **Streaming fixes** | Improve SSE handling, add reconnect logic |
| **Prompt improvements** | Improve the system prompt in `server.js` |
| **Code highlighting** | Add syntax highlighting to code blocks |
| **Mobile support** | Make the UI responsive for mobile devices |

## ✅ Pull Request Checklist

- [ ] Tested locally (backend + frontend running)  
- [ ] No new dependencies unless truly necessary  
- [ ] No breaking changes to `/api/*` endpoints  
- [ ] `.env` not committed  
- [ ] Code is clean and readable  

## 🐛 Reporting Issues

When reporting a bug, include:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Node.js version: `node --version`
- Browser + version

## 📄 License

By contributing, you agree your contributions are licensed under the **MIT License**.
