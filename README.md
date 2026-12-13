# CustomerX — AI Customer Simulation Platform

> **AI Customers. Real Conversations. Measurable Experiences.**

CustomerX is an AI-powered customer simulation and testing platform that enables developers and businesses to test customer-support systems by interacting with realistic, autonomous AI customers.

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- Google Gemini API key (get one from [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd customerx
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure environment variables**
   ```bash
   cd ../backend
   cp .env.example .env
   # Edit .env and add your GEMINI_API_KEY
   ```

### Running Locally

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

Vite keeps a lock while its development server is running. If Vite reports an existing server, use that server or stop its terminal with Ctrl+C before starting another instance. Do not bypass the lock unless you have confirmed the existing process is safe to replace.

Open `http://localhost:5173` in your browser.

## 📁 Project Structure

```
customerx/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── config/         # Configuration (env, database, Gemini)
│   │   ├── middleware/     # Express middleware (validation, errors, logging)
│   │   ├── modules/        # Feature modules
│   │   │   ├── scenarios/      # Scenario CRUD
│   │   │   ├── conversations/  # Conversation management
│   │   │   ├── evaluation/     # AI evaluation engine
│   │   │   └── reports/        # Report generation
│   │   ├── routes/         # Route registration
│   │   ├── services/       # Business logic services
│   │   │   └── ai-engine/      # Gemini integration
│   │   ├── utils/          # Utility functions
│   │   └── server.js       # Express app entry point
│   ├── data/               # SQLite database (gitignored)
│   ├── .env                # Environment variables (gitignored)
│   └── package.json
├── frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── layouts/        # Layout components
│   │   ├── services/       # API client
│   │   ├── hooks/          # Custom React hooks
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx         # App with routing
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── Project Docs/           # Project documentation
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | Yes | - | Google Gemini API key. Required at backend startup and for simulation/evaluation AI features. |
| `GEMINI_MODEL` | No | `gemini-1.5-flash` | Gemini model to use |
| `PORT` | No | `5000` | Backend server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `FRONTEND_URL` | No | `http://localhost:5173` | Frontend URL for CORS |
| `MAX_TURNS` | No | `20` | Maximum conversation turns |
| `GEMINI_TIMEOUT_MS` | No | `30000` | Gemini API timeout |
| `LIBSQL_CONNECTION_URL` | Yes | - | Turso/libSQL database URL |
| `LIBSQL_AUTH_TOKEN` | Yes | - | Turso/libSQL authentication token |

### Frontend Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_BASE` | No | `http://localhost:5000/api` | Backend API base URL |

## 🚀 Deploying to Vercel

The production deployments are available at [customerx-web.vercel.app](https://customerx-web.vercel.app) and [customerx-api.vercel.app](https://customerx-api.vercel.app). The frontend and backend are separate Vercel projects:

1. **Backend API**: Set the project root directory to `backend`. Vercel detects the Express app in `src/server.js`.
   Add these environment variables in the Vercel project settings:
   - `GEMINI_API_KEY`
   - `LIBSQL_CONNECTION_URL`
   - `LIBSQL_AUTH_TOKEN`
   - `FRONTEND_URL` set to the frontend's production origin (for example, `https://customerx-web.vercel.app`)
   - `NODE_ENV=production`
2. **Frontend**: Set the project root directory to `frontend` and use the Vite preset. Add `VITE_API_BASE` set to the backend URL with `/api` appended (for example, `https://customerx-api.vercel.app/api`).
   The [frontend Vercel config](frontend/vercel.json) rewrites client-side routes to `index.html`, so direct links such as `/simulate/1` work.
3. Deploy the backend and frontend. If you change either project's environment variables, redeploy that project for the changes to take effect.

The current deployments were made with the Vercel CLI; the projects are not connected to Git for automatic deployments. Connect both projects to the same Git repository in Vercel if you want deployments on every push. Set variables for Production (and Preview if you use preview deployments). The backend's `FRONTEND_URL` must match the browser origin exactly for CORS. Keep Gemini and Turso credentials in the backend project's settings only; never use `VITE_` for secrets or commit credentials to the repository.

## 🎯 Features

- **3 Predefined Scenarios**: Subscription Cancellation, AC Repair, Damaged Laptop
- **3 Customer Personas**: Polite, Frustrated, Persistent
- **3 Difficulty Levels**: Easy, Medium, Hard
- **AI Customer Engine**: Powered by Google Gemini
- **Real-time Chat Interface**: Human support agent vs AI customer
- **Conversation State Management**: Turn tracking, objective pursuit, patience
- **AI Evaluation Engine**: 5-dimension scoring with evidence
- **Local Persistence**: SQLite database
- **Simulation History**: View past conversations and reports

## 📡 API Endpoints

### Scenarios
- `GET /api/scenarios` - List all scenarios
- `GET /api/scenarios/predefined` - List predefined scenarios
- `GET /api/scenarios/:id` - Get scenario details
- `POST /api/scenarios` - Create custom scenario
- `PUT /api/scenarios/:id` - Update scenario
- `DELETE /api/scenarios/:id` - Delete scenario

### Conversations
- `POST /api/conversations/start` - Start new simulation
- `POST /api/conversations/:id/message` - Send agent message
- `POST /api/conversations/:id/end` - End simulation
- `GET /api/conversations/:id` - Get conversation with messages
- `GET /api/conversations` - List conversations

### Evaluation
- `POST /api/conversations/:id/evaluate` - Generate evaluation
- `GET /api/conversations/:id/evaluate` - Get evaluation

### Reports
- `GET /api/reports/:id` - Get full report (conversation + scenario + evaluation)

### Health
- `GET /health` - Health check

## 🧪 Testing the Flow

1. Open `http://localhost:5173`
2. Click "New Simulation" or go to "Scenarios"
3. Select a scenario (e.g., "AC Not Cooling")
4. Choose a persona (Polite/Frustrated/Persistent)
5. Choose difficulty (Easy/Medium/Hard)
6. Click "Start Simulation"
7. Chat with the AI customer as a support agent
8. Click "End" when done or wait for objective completion
9. Click "Generate Evaluation Report"
10. View the detailed report with scores and evidence

## 🛠 Development

### Backend Commands
```bash
cd backend
npm run dev      # Start with nodemon (auto-reload)
npm run start    # Production start
```

### Frontend Commands
```bash
cd frontend
npm run dev      # Start Vite dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run oxlint
```

## 📚 Documentation

- [Project Overview](Project%20Docs/PROJECT_OVERVIEW.md)
- [Requirements](Project%20Docs/REQUIREMENTS.md)
- [System Architecture](Project%20Docs/SYSTEM_ARCHITECTURE.md)
- [Development Roadmap](Project%20Docs/DEVELOPMENT_ROADMAP.md)
- [Database Schema](Project%20Docs/DATABASE_SCHEMA.md)
- [API Contracts](Project%20Docs/API_CONTRACTS.md)
- [Developer Handoff](Project%20Docs/CustomerX_Developer_Handoff.md)

## 🔒 Security

- Gemini API key is **never** exposed to the frontend
- All AI requests go through the backend
- `.env` files are gitignored
- Input validation with Zod on all endpoints
- Structured output parsing and validation for AI responses

## 📝 License

MIT License - see LICENSE file for details.

---

Built with ❤️ for the CustomerX project.
