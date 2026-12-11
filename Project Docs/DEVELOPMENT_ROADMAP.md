# CustomerX Development Roadmap

## Vision
Build an AI-powered customer simulation platform that lets developers test support systems with realistic AI customers before real customers encounter them.

**Tagline:** *AI Customers. Real Conversations. Measurable Experiences.*

---

## Current Status: v1.0 MVP (48-Hour Sprint)

### Sprint Goal
Deliver a working end-to-end simulation: **Scenario → AI Customer → Human Agent → Evaluation → Saved Report**

### Timeline: 48 Hours (2 Days)

---

### Day 1: Foundation & AI Customer Engine

| Time | Milestone | Deliverable |
|------|-----------|-------------|
| 08:00–11:00 | Project Setup | Repo created, React+Vite frontend, Express backend, dependencies installed, both running locally |
| 11:00–13:00 | Gemini Connection | API key configured, `@google/genai` initialized, test prompt/response working, errors handled |
| 13:00–14:00 | **Lunch Break** | |
| 14:00–17:00 | AI Customer Engine | Reusable Gemini service, prompt builder, customer engine with 3 personas, 3 predefined scenarios, initial message generation, response generation |
| 17:00–20:00 | Conversation Management | Start/message/end endpoints, message persistence, state management, turn limits, status checks |

**Day 1 Definition of Done:**
- Human can send messages via API
- Gemini responds as consistent customer across all 3 scenarios
- Conversation state maintained (turn count, objective, patience)
- Messages persisted to SQLite

---

### Day 2: Frontend, Evaluation & Integration

| Time | Milestone | Deliverable |
|------|-----------|-------------|
| 08:00–11:00 | Frontend Pages | Dashboard, Scenario selection, New simulation config, Chat interface, Basic navigation |
| 11:00–14:00 | Frontend/Backend Integration | Connect React to Express, start simulations from UI, display messages, submit replies, loading/error states, end simulation |
| 14:00–16:00 | Evaluation Engine | Separate evaluator prompt, structured JSON output, score calculation, strengths/improvements, summary generation |
| 16:00–18:00 | Persistence & Reports | Save scenarios, conversations, messages, evaluations, Report view, Simulation history |
| 18:00–20:00 | Testing & Demo | Full flow testing, bug fixes, error handling, transcript persistence, evaluation verification, README update, demo recording |

**Day 2 Definition of Done (MVP Complete):**
1. Open CustomerX locally
2. Select a scenario
3. Choose customer persona
4. Start simulation
5. Receive Gemini-generated opening complaint
6. Reply as human support agent
7. Continue realistic conversation
8. End simulation
9. Generate evaluation report
10. Reopen transcript and report

---

## Version Roadmap

### v1.0 — Text MVP (Current Sprint)
**Target:** 48 hours  
**Scope:** Text-only, human support agent, local SQLite, 3 scenarios, 3 personas, evaluation reports

| Feature | Status |
|---------|--------|
| Scenario builder (predefined) | 🎯 In Sprint |
| Custom scenario creation | ⏳ If time permits |
| 3 Customer personas | 🎯 In Sprint |
| 3 Difficulty levels | 🎯 In Sprint |
| AI Customer Engine (Gemini) | 🎯 In Sprint |
| Conversation state management | 🎯 In Sprint |
| Chat simulator UI | 🎯 In Sprint |
| Simulation ending controls | 🎯 In Sprint |
| AI Evaluation Engine | 🎯 In Sprint |
| Local persistence (SQLite) | 🎯 In Sprint |
| Simulation history | 🎯 In Sprint |
| Voice/Telephony | ❌ Explicitly excluded |
| AI-to-AI testing | ❌ v2.0 |
| Authentication/Multi-user | ❌ Future |
| Payments/Subscriptions | ❌ Future |

---

### v2.0 — AI-to-AI Testing
**Target:** Post-MVP (2–4 weeks)

| Feature | Description |
|---------|-------------|
| External Support Agent API | Connect CustomerX to external AI support agents (OpenAI, Anthropic, custom) |
| Autonomous Test Runs | Schedule and run batch simulations without human operator |
| Test Suite Management | Define test suites with multiple scenarios, track pass/fail rates |
| Webhook Integration | Notify external systems on simulation completion |
| API Authentication | API keys for programmatic access |

---

### v3.0 — Voice Generation
**Target:** 1–2 months after v2.0

| Feature | Description |
|---------|-------------|
| Text-to-Speech | AI customer speaks (ElevenLabs, OpenAI TTS, or open-source) |
| Speech-to-Text | Human agent can speak (Whisper, browser SpeechRecognition) |
| Voice Persona Configuration | Tone, accent, speaking rate per persona |
| Audio Transcript | Store and playback conversation audio |

---

### v4.0 — Telephony Integration
**Target:** 3–6 months after v3.0

| Feature | Description |
|---------|-------------|
| SIP/VoIP Integration | Connect to phone systems (Twilio, Plivo, Asterisk) |
| Test Phone Numbers | Dedicated numbers for authorized testing only |
| Call Recording | Full audio recording with consent handling |
| IVR Navigation | AI customer navigates phone menus |
| Compliance | TCPA, GDPR, call recording consent workflows |

---

## Technical Debt & Improvement Backlog

### Architecture
- [ ] Add request/response logging middleware
- [ ] Implement structured logging (Pino/Winston)
- [ ] Add health check endpoint (`/health`)
- [ ] Circuit breaker for Gemini API calls
- [ ] Request validation middleware (Zod)

### Database
- [ ] Add migration system (v1.0 uses direct exec)
- [ ] Connection pooling for scale
- [ ] Read replicas for analytics queries
- [ ] Soft deletes for audit trail

### AI/ML
- [ ] Prompt versioning and A/B testing
- [ ] Fine-tuned model for customer simulation
- [ ] Evaluation model calibration against human raters
- [ ] RAG for scenario-specific knowledge (product docs, policies)

### Frontend
- [ ] Design system / component library
- [ ] Dark/light theme toggle
- [ ] Keyboard shortcuts for power users
- [ ] Real-time updates (WebSockets) for collaborative viewing
- [ ] Accessibility audit (WCAG 2.1 AA)

### Testing
- [ ] Unit tests for prompt builders
- [ ] Integration tests for API endpoints
- [ ] E2E tests for critical flows (Playwright/Cypress)
- [ ] Gemini response mocking for CI
- [ ] Load testing for concurrent simulations

### DevOps
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Dockerfile for containerization
- [ ] Staging environment
- [ ] Production deployment (Vercel/Render/Fly.io)
- [ ] Monitoring (Sentry, Datadog)
- [ ] Automated dependency updates (Dependabot)

---

## Quality Gates

### Definition of Ready (for any story)
- [ ] Acceptance criteria defined
- [ ] Dependencies identified
- [ ] Technical approach agreed
- [ ] Estimated effort < 2 days (split if larger)

### Definition of Done (per story)
- [ ] Code complete and self-reviewed
- [ ] Unit tests pass
- [ ] Manual QA verified
- [ ] No console errors/warnings
- [ ] Documentation updated (if API/schema changed)
- [ ] Deployed to staging

### Release Criteria (per version)
- [ ] All critical/high bugs resolved
- [ ] Performance benchmarks met (<2s Gemini response p95)
- [ ] Security scan clean
- [ ] Demo recording available
- [ ] Changelog published

---

## Resource Requirements

### v1.0 (Current)
| Resource | Specification |
|----------|---------------|
| Compute | Local development machine |
| AI | Gemini API Free Tier |
| Database | SQLite (file-based) |
| Hosting | Localhost only |
| Team | 1 developer |

### v2.0+
| Resource | Specification |
|----------|---------------|
| Compute | Cloud VM or serverless (Render, Fly.io, Vercel) |
| AI | Gemini API Paid Tier + fallback providers |
| Database | PostgreSQL (managed) |
| Hosting | Container orchestration |
| Team | 2–3 developers |

---

## Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Gemini quota exhausted mid-sprint | Medium | High | Track usage, cache responses, reduce call frequency, have fallback prompts |
| AI customer behaves inconsistently | High | High | Structured state, explicit prompts, validation, few-shot examples |
| Evaluation scores unreliable | Medium | High | Explicit rubric, transcript evidence, human calibration |
| 48-hour scope too ambitious | High | High | Freeze scope at Day 1 EOD, cut optional features ruthlessly |
| API key exposed in repo | Low | Critical | `.env` in `.gitignore`, backend-only, secret scanning in CI |
| SQLite corruption under load | Low | Medium | WAL mode, regular backups, migrate to PG for v2.0 |

---

## Milestones Summary

| Milestone | Target Date | Status |
|-----------|-------------|--------|
| Project initialized | Day 1, 11:00 | 🎯 Planned |
| Gemini connected | Day 1, 13:00 | 🎯 Planned |
| AI Customer Engine working | Day 1, 17:00 | 🎯 Planned |
| Backend API complete | Day 1, 20:00 | 🎯 Planned |
| Frontend pages built | Day 2, 11:00 | 🎯 Planned |
| Full integration working | Day 2, 14:00 | 🎯 Planned |
| Evaluation engine working | Day 2, 16:00 | 🎯 Planned |
| **MVP Complete** | **Day 2, 20:00** | 🎯 **Target** |
| v2.0 Design Review | Week 3 | ⏳ Future |
| v2.0 Release | Week 6 | ⏳ Future |

---

## Success Metrics

### v1.0 (MVP)
- [ ] 3 scenarios working end-to-end
- [ ] 25+ test conversations completed
- [ ] 90% scenario completion rate
- [ ] 85% objective evaluation accuracy
- [ ] Zero major contradictions in test set
- [ ] Full demo without manual DB edits

### v2.0+
- [ ] 10+ external AI agents integrated
- [ ] 1000+ automated test runs/week
- [ ] <5% false positive evaluation rate
- [ ] 5+ pilot customers

---

## Changelog
| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-09 | — | Initial roadmap from developer handoff |