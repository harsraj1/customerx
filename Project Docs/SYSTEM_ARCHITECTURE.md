# CustomerX — System Architecture

## Overview
Technical architecture for the CustomerX MVP: a React frontend with Node.js/Express backend, Google Gemini AI integration, and SQLite persistence.

**Architecture Style:** Monolithic backend with REST API, SPA frontend  
**Deployment:** Local development only (v1.0)  
**Cost Target:** Zero-cost tools and free-tier API usage

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │           React + Vite SPA (Port 5173)                   │   │
│  │  Dashboard │ Scenarios │ Simulate │ Chat │ Report │ History│   │
│  └──────────────────────────┬──────────────────────────────┘   │
│                             │ HTTP/REST                          │
│                             ▼                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXPRESS BACKEND (Port 5000)                   │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐ │
│  │  Scenarios  │ │Conversations│ │ Evaluation  │ │  Reports  │ │
│  │   Module    │ │   Module    │ │   Module    │ │  Module   │ │
│  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘ └─────┬────┘ │
│         │               │               │             │       │
│         └───────────────┼───────────────┼─────────────┘       │
│                         ▼               ▼                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                    AI ENGINE SERVICE                     │  │
│  │  ┌─────────────────────┐  ┌─────────────────────────┐   │  │
│  │  │  Customer Engine    │  │   Evaluator Engine      │   │  │
│  │  │  (prompt builder)   │  │   (prompt builder)      │   │  │
│  │  └──────────┬──────────┘  └───────────┬─────────────┘   │  │
│  │             │                         │                  │  │
│  │             ▼                         ▼                  │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │           Gemini Service (@google/genai)         │    │  │
│  │  │  - API key management                           │    │  │
│  │  │  - Request/response handling                    │    │  │
│  │  │  - Error handling, retries, timeouts            │    │  │
│  │  │  - Structured output parsing + validation       │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  └─────────────────────────────────────────────────────────┘  │
│                         │                                      │
│                         ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                    SQLITE DATABASE                       │  │
│  │  scenarios │ conversations │ messages │ evaluations      │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### Frontend (React + Vite)

**Tech Stack:**
- React 18+ with functional components & hooks
- Vite for dev server & build
- Tailwind CSS for styling
- Lucide React for icons
- Native fetch for API calls

**Structure:**
```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── MessageBubble.jsx
│   │   ├── ScenarioCard.jsx
│   │   ├── ScoreDisplay.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── ErrorAlert.jsx
│   ├── pages/            # Route-level pages
│   │   ├── Dashboard.jsx
│   │   ├── Scenarios.jsx
│   │   ├── NewSimulation.jsx
│   │   ├── ChatSimulator.jsx
│   │   ├── EvaluationReport.jsx
│   │   └── History.jsx
│   ├── layouts/          # Page layouts
│   │   └── MainLayout.jsx
│   ├── services/         # API client
│   │   └── api.js
│   ├── hooks/            # Custom React hooks
│   │   ├── useConversation.js
│   │   └── useScenarios.js
│   ├── utils/            # Helpers
│   │   └── formatters.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

**Key Patterns:**
- Page components fetch data via custom hooks
- API service centralizes all HTTP calls with error handling
- Message bubbles distinguish customer (left, gray) vs agent (right, blue)
- Loading states for all async operations
- Error boundaries for graceful degradation

---

### Backend (Node.js + Express)

**Tech Stack:**
- Node.js 20+ (ESM)
- Express 4.x
- `@google/genai` for Gemini
- `better-sqlite3` for database
- Zod for validation
- `cors`, `dotenv` for config

**Structure:**
```
backend/
├── src/
│   ├── config/
│   │   ├── database.js      # SQLite connection + schema init
│   │   ├── gemini.js        # Gemini client initialization
│   │   └── env.js           # Validated env config
│   ├── modules/
│   │   ├── scenarios/
│   │   │   ├── scenarios.routes.js
│   │   │   ├── scenarios.controller.js
│   │   │   ├── scenarios.service.js
│   │   │   ├── scenarios.validation.js
│   │   │   └── scenarios.repository.js
│   │   ├── conversations/
│   │   │   ├── conversations.routes.js
│   │   │   ├── conversations.controller.js
│   │   │   ├── conversations.service.js
│   │   │   ├── conversations.validation.js
│   │   │   └── conversations.repository.js
│   │   ├── evaluation/
│   │   │   ├── evaluation.routes.js
│   │   │   ├── evaluation.controller.js
│   │   │   ├── evaluation.service.js
│   │   │   └── evaluation.validation.js
│   │   └── reports/
│   │       ├── reports.routes.js
│   │       └── reports.controller.js
│   ├── services/
│   │   └── ai-engine/
│   │       ├── gemini.service.js      # Core Gemini wrapper
│   │       ├── prompt.builder.js      # Prompt templates
│   │       ├── customer.engine.js     # Customer AI logic
│   │       └── evaluator.engine.js    # Evaluation AI logic
│   ├── middleware/
│   │   ├── validation.js      # Zod validation middleware
│   │   ├── errorHandler.js    # Centralized error handling
│   │   └── requestLogger.js   # Request logging
│   ├── routes/
│   │   └── index.js           # Route registration
│   ├── utils/
│   │   ├── db.js              # DB helpers
│   │   └── json.js            # Safe JSON parse
│   └── server.js              # Express app setup
├── data/                      # SQLite database file (gitignored)
├── .env                       # Environment variables (gitignored)
├── .env.example
├── package.json
└── nodemon.json
```

**Module Pattern:** Each module is self-contained with routes, controller, service, validation, repository.

---

### AI Engine Service

**Gemini Service (`gemini.service.js`):**
```javascript
// Core responsibilities:
- Initialize GoogleGenAI client with API key
- generateContent(prompt, config) → validated response
- handleStructuredOutput(schema, prompt) → parsed JSON
- Error handling: quota, rate limit, network, timeout
- Request/response logging (sanitized)
```

**Prompt Builder (`prompt.builder.js`):**
```javascript
// Responsibilities:
- buildCustomerPrompt(scenario, state, history, persona, difficulty)
- buildEvaluatorPrompt(scenario, transcript, rubric, policies)
- Separate templates for each engine
- Versionable, testable prompt construction
```

**Customer Engine (`customer.engine.js`):**
```javascript
// Responsibilities:
- generateOpeningMessage(scenario, persona, difficulty)
- generateResponse(scenario, state, history, agentMessage)
- updateConversationState(response, currentState)
- validateCustomerOutput(output) → structured state updates
- Enforce: role adherence, fact consistency, objective pursuit
```

**Evaluator Engine (`evaluator.engine.js`):**
```javascript
// Responsibilities:
- evaluateConversation(scenario, transcript, policies)
- parseEvaluationOutput(rawOutput) → validated report
- calculateScores(report) → overall score
- validateScores(report) → 0-100 range
```

---

### Database Layer

**Connection (`config/database.js`):**
```javascript
import Database from 'better-sqlite3';
const db = new Database('./data/customerx.db');
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
// Schema initialization on startup
```

**Repositories:** Each module has a repository for DB operations (CRUD + custom queries).

---

## Data Flow

### 1. Start Simulation
```
User → POST /api/conversations/start
  → Validate scenario exists
  → Build initial state (customer, scenario, objective)
  → Call Customer Engine: generateOpeningMessage()
  → Save conversation + opening message
  → Return conversation with first customer message
```

### 2. Send Message (Agent → Customer)
```
User → POST /api/conversations/:id/message
  → Validate conversation active
  → Save agent message
  → Load conversation state + recent history
  → Call Customer Engine: generateResponse()
  → Validate customer response
  → Update state (turn count, disclosed facts, patience)
  → Save customer message + updated state
  → Return updated conversation + customer response
```

### 3. End Simulation
```
User → POST /api/conversations/:id/end
  → Update status = 'ended', set ended_at
  → Return final conversation
```

### 4. Generate Evaluation
```
User → POST /api/conversations/:id/evaluate
  → Validate conversation ended
  → Load full transcript + scenario
  → Call Evaluator Engine: evaluateConversation()
  → Validate structured output
  → Save evaluation report
  → Return report
```

---

## Security Architecture

### API Key Protection
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Frontend   │────►│  Backend    │────►│  Gemini API │
│  (Browser)  │     │  (Server)   │     │  (Google)   │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │                    │
       │ No API key        │ API key in         │
       │ No direct calls   │ .env (gitignored)  │
       └───────────────────┴────────────────────┘
```

### Validation Layers
1. **Frontend:** TypeScript types / JSDoc + runtime checks
2. **API Gateway:** Zod schema validation on all endpoints
3. **Service Layer:** Business logic validation
4. **AI Output:** Structured output parsing + Zod validation before persist
5. **Database:** Foreign keys, CHECK constraints, NOT NULL

### Data Privacy
- Fictional data only in scenarios
- No real PII, payment info, or credentials
- Local SQLite — no cloud persistence
- `.env` in `.gitignore` enforced

---

## Error Handling Strategy

| Layer | Approach |
|-------|----------|
| **Gemini API** | Retry with exponential backoff (max 2), timeout 30s, circuit breaker after 5 failures |
| **Validation** | Zod → 400 with field-level errors |
| **Business Logic** | Custom error codes (CONVERSATION_ENDED, TURN_LIMIT, OBJECTIVE_MET) |
| **Database** | Transactions for multi-table ops, WAL mode |
| **Frontend** | Toast notifications, inline errors, preserved transcript on API failure |

**Error Response Format:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR|NOT_FOUND|GEMINI_ERROR|QUOTA_EXCEEDED",
    "message": "Human-readable message",
    "details": {}
  }
}
```

---

## Configuration

### Environment Variables (`.env`)
```env
# Required
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-flash  # or current free-tier model

# Optional
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MAX_TURNS=20
GEMINI_TIMEOUT_MS=30000
```

### Frontend Config (`.env`)
```env
VITE_API_BASE=http://localhost:5000/api
```

---

## Development Workflow

### Commands
```bash
# Backend
cd backend
npm run dev      # nodemon server.js
npm run start    # node server.js

# Frontend
cd frontend
npm run dev      # vite
npm run build    # vite build
npm run preview  # preview build
```

### Database
- Auto-initialized on backend startup
- File: `backend/data/customerx.db`
- Seed data: 3 predefined scenarios inserted on first run

---

## Scalability Considerations (Post-MVP)

| Current (v1.0) | Future (v2.0+) |
|----------------|----------------|
| SQLite file | PostgreSQL (managed) |
| Single process | Horizontal scaling (PM2/K8s) |
| In-memory state | Redis for session state |
| Synchronous Gemini | Async queue (BullMQ) |
| No auth | JWT + RBAC |
| Local only | Container + Cloud deployment |

---

## Monitoring & Observability (Post-MVP)
- Structured logging (Pino)
- Request/response logging (sanitized)
- Gemini usage tracking
- Error rates & latency metrics
- Health check endpoint (`GET /health`)

---

## Changelog
| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-09 | Initial architecture from developer handoff |