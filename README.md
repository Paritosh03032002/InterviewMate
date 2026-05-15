# InterviewMate 🎙️

> AI-powered mock interview platform. Pick a role, answer AI-generated questions, get instant scoring + feedback, and track your progress over time.

Built end-to-end with **Java 21 + Spring Boot 3 + Spring AI + React + TypeScript + Tailwind + PostgreSQL**.

```
┌──────────────────┐    REST + JWT     ┌──────────────────────┐    Spring AI    ┌────────┐
│  React + Vite    │ ────────────────► │   Spring Boot 3      │ ──────────────► │ OpenAI │
│  TypeScript + TW │ ◄──────────────── │   Java 21            │ ◄────────────── │  API   │
└──────────────────┘                   └─────────┬────────────┘                 └────────┘
                                                 │ JPA
                                                 ▼
                                          ┌────────────┐
                                          │ PostgreSQL │
                                          └────────────┘
```

## ✨ Features

- 🎯 **Role-specific questions** — Java Backend, React Frontend, DevOps, Data Engineer, or write your own role
- 🤖 **AI scoring & feedback** — every answer gets a 0–10 score and focused 2–4 sentence feedback
- 📈 **Progress tracking** — average score, per-role history, weak topics
- 🔒 **Secure auth** — JWT-based, BCrypt password hashing
- 🎨 **Polished UI** — dark theme, responsive, smooth interactions
- 🐳 **One-command Postgres** via Docker Compose

## 🚀 Quick start

### Prerequisites
- Java 21+
- Maven 3.9+
- Node.js 20+
- Docker (for Postgres)
- OpenAI API key

### 1. Boot Postgres

```bash
docker compose up -d
```

### 2. Run the backend

```bash
cd backend
export OPENAI_API_KEY=sk-...                 # required
export JWT_SECRET=$(openssl rand -base64 48) # optional, has dev default
./mvnw spring-boot:run
```

The API is now running at `http://localhost:8080`.

### 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>, register, and start your first mock interview.

## 🧱 Tech stack

| Layer | Stack |
|---|---|
| **Backend** | Spring Boot 3.3 · Java 21 · Spring Security · Spring Data JPA · Spring AI (OpenAI) · JJWT · Lombok |
| **Database** | PostgreSQL 16 |
| **Frontend** | React 18 · TypeScript · Vite · Tailwind CSS · React Router |
| **AI** | OpenAI `gpt-4o-mini` (configurable) via Spring AI `ChatClient` |
| **Infra** | Docker Compose (Postgres) |

## 📡 API surface

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | `{email, password, name}` → `{token, userId, email, name}` |
| POST | `/api/auth/login` | — | `{email, password}` → `{token, ...}` |
| GET  | `/api/auth/me` | Bearer | Current user |
| POST | `/api/interviews` | Bearer | `{role, difficulty, totalQuestions}` → generates questions, returns full interview |
| GET  | `/api/interviews` | Bearer | List user's interviews (newest first) |
| GET  | `/api/interviews/{id}` | Bearer | One interview with all questions + feedback |
| POST | `/api/interviews/{id}/questions/{qid}/answer` | Bearer | `{answer}` → AI scores it; auto-completes interview when last question answered |

## 🗂️ Data model

```
User (id, email, passwordHash, name, createdAt)
  └─ Interview (id, role, difficulty, totalQuestions, status, overallScore, summary, createdAt, completedAt)
       └─ Question (id, position, prompt, userAnswer, score, feedback)
```

## 🧠 How the AI works

Three deterministic prompts (no agents, no RAG — kept intentionally simple for clarity):

1. **Question generation** — given role + difficulty + count, asks for a JSON array of questions.
2. **Per-answer evaluation** — given role + question + candidate answer, returns `{score, feedback}` JSON.
3. **Session summary** — given all Q/A/scores, returns a 3–5 sentence motivating summary.

All AI calls go through `AiService.java` using Spring AI's `ChatClient`. Swap the provider/model by changing two lines in `application.yml`.

## 🛠️ Project layout

```
interview-mate/
├── backend/                       # Spring Boot 3 + Java 21
│   ├── pom.xml
│   └── src/main/java/com/paritosh/interviewmate/
│       ├── InterviewMateApplication.java
│       ├── ai/AiService.java                 # Spring AI integration
│       ├── auth/                             # JWT auth (register, login, me)
│       ├── config/SecurityConfig.java        # CORS + filter chain
│       ├── interview/                        # entities, repo, service, controller
│       └── user/                             # User entity + repo
├── frontend/                      # React + TS + Vite + Tailwind
│   └── src/
│       ├── api/client.ts                     # typed fetch wrapper
│       ├── auth/AuthContext.tsx
│       ├── components/Navbar.tsx
│       └── pages/                            # Landing, Login, Register, Dashboard, NewInterview, Session
├── docker-compose.yml             # Postgres only
├── LICENSE
└── README.md
```

## ⚙️ Configuration

All knobs are env-var driven (sensible dev defaults for everything except `OPENAI_API_KEY`):

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | **Required.** Your OpenAI key. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model to use. |
| `JWT_SECRET` | dev placeholder | Base64-encoded HMAC secret. **Set in production.** |
| `DB_URL` | `jdbc:postgresql://localhost:5433/interviewmate` | Postgres JDBC URL |
| `DB_USER` | `interviewmate` | DB user |
| `DB_PASSWORD` | `interviewmate` | DB password |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |

## 🗺️ Roadmap

- [ ] Speech-to-text answers (record audio, transcribe with Whisper)
- [ ] Role-based question banks + caching to reduce token spend
- [ ] Topic tagging on questions → weakness heatmap
- [ ] Shareable result page (read-only public link)
- [ ] Export session as PDF
- [ ] OAuth login (Google / GitHub)
- [ ] Multi-turn follow-up questions from AI based on weak answers

## 👨‍💻 Author

**Paritosh Mayande** — Java Full Stack Developer & AI engineer

- GitHub: [@Paritosh03032002](https://github.com/Paritosh03032002)

## 📄 License

MIT — see [LICENSE](./LICENSE).
