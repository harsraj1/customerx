# CustomerX — Project Overview

## Executive Summary

**CustomerX** is an AI-powered customer simulation and testing platform that enables developers and businesses to test customer-support systems by interacting with realistic, autonomous AI customers.

**Core Product Promise:** *Test customer support with realistic AI customers before real customers encounter the system.*

**Tagline:** **AI Customers. Real Conversations. Measurable Experiences.**

---

## The Problem

Companies building chatbots, AI voice agents, and customer-support systems need to validate their systems against real-world customer interactions. Current testing approaches fall short:

| Current Approach | Limitation |
|------------------|------------|
| Manual testing | Time-consuming, repetitive, doesn't scale |
| Fixed scripts | Cannot handle unexpected questions, negotiation, or changing customer behavior |
| Team members as customers | Inconsistent, biased, limited scenario variety |

**Example scenarios that are hard to test today:**
- Subscription cancellation with retention offers
- Warranty claims (AC not cooling, 15 days old)
- Damaged delivery negotiation (replacement vs refund)
- Escalating frustration with unresolved complaints
- Post-return-window refund requests

---

## The Solution

CustomerX creates **autonomous AI customers** with defined personalities, objectives, and scenario facts. A human support agent chats with the AI customer through a web interface. The AI customer:
- Responds dynamically to actual messages (not scripted)
- Remembers conversation history and scenario facts
- Pursues a defined objective (e.g., "get free technician visit")
- Challenges unsuitable solutions
- Accepts valid resolutions
- Adjusts frustration/patience realistically

After the simulation, a **separate AI evaluator** analyzes the transcript and produces a structured performance report.

---

## Target Users (Beachhead First)

| Segment | Use Case |
|---------|----------|
| **AI customer-support startups** | Test their AI agents with varied customer behaviors |
| **AI voice-agent developers** | Validate customer scenarios before voice integration |
| **Chatbot developers** | Test conversational quality and edge cases |
| SaaS companies | Test support workflows |
| E-commerce companies | Test delivery, return, refund scenarios |
| BPOs & call centers | Train and evaluate human support teams |
| Customer experience teams | Measure support quality |

**Initial beachhead:** Startups and developers building AI customer-support agents — they understand the value of repeatable conversation testing and provide technical feedback.

---

## Product Boundary

### v1.0 — Text MVP (Current: 48-Hour Sprint)
| Included | Excluded |
|----------|----------|
| Scenario builder (3 predefined) | Speech-to-text / Text-to-speech |
| 3 Customer personas | Voice generation |
| 3 Difficulty levels | Telephony / phone calls |
| Autonomous AI customer (Gemini) | AI-to-AI autonomous testing |
| Human support agent chat UI | External support-agent API integration |
| Conversation state & history | Payments / subscriptions |
| AI evaluation reports | Enterprise multi-tenancy |
| Local SQLite persistence | Complex auth / RBAC |
| Simulation history | Multilingual support |

### Future Versions
| Version | Capability |
|---------|------------|
| v2.0 | AI-to-AI testing via external support-agent APIs |
| v3.0 | Voice generation and speech recognition |
| v4.0 | Telephony integration (authorized test numbers only) |

---

## Key Features (v1.0)

### 1. Scenario Builder
- 3 predefined scenarios (Subscription, AC Repair, Damaged Laptop)
- Configurable: persona, difficulty, language, objective
- Structured scenario data (purchase age, warranty, policies)
- Acceptance criteria for objective validation

### 2. Customer Personas
| Persona | Behavior |
|---------|----------|
| **Polite** | Calm, respectful, cooperative |
| **Frustrated** | Dissatisfied, impatient, not abusive |
| **Persistent** | Firm, determined, rejects unsuitable solutions |

### 3. Difficulty Levels
- **Easy:** Cooperative, straightforward
- **Medium:** Follow-up questions, may reject first answer
- **Hard:** Persistent, more objections, complex resolution

### 4. AI Customer Engine (Gemini)
- Generates opening complaint
- Maintains role (never becomes support agent)
- Uses scenario facts consistently
- Remembers conversation history
- Challenges unsuitable solutions
- Accepts valid resolutions
- Recognizes objective completion
- Stops at turn limit or user action

### 5. Conversation State (Structured)
```json
{
  "customer": { "name": "Rahul", "personality": "frustrated", "patience": 2 },
  "scenario": { "product": "AC", "problem": "Not cooling", "purchaseAgeDays": 15, "warranty": "Active" },
  "objective": { "primary": "Free technician visit", "completed": false },
  "conversation": { "turnCount": 4, "status": "active" }
}
```

### 6. Chat Simulator UI
- Scenario details & persona indicator
- Transcript with distinct customer/agent styling
- Human input with send/end controls
- Loading & error states
- Turn counter

### 7. AI Evaluation Engine (Separate from Customer Engine)
**Dimensions scored (0–100):**
- Issue Understanding
- Communication
- Professionalism
- Resolution Effectiveness
- Policy Compliance

**Output:** Structured JSON with overall score, objective status, strengths, improvements, summary, and transcript evidence.

### 8. Simulation History
- List past simulations with status, scores, persona
- Reopen full transcript and evaluation report

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express |
| AI Provider | Google Gemini API |
| AI SDK | `@google/genai` (official) |
| Database | SQLite (local) |
| DB Driver | `better-sqlite3` |
| Validation | Zod |
| Icons | Lucide React |

**Architecture Principle:** Frontend never calls Gemini directly. All AI requests route through backend to protect API key.

---

## High-Level Architecture

```
React + Vite Frontend
        │
        │ HTTP / REST
        ▼
Node.js + Express Backend
        │
        ├──── Scenario Module
        ├──── Conversation Module
        ├──── Customer Engine ────► Gemini API
        ├──── Evaluation Engine ──► Gemini API
        └──── SQLite Database
```

---

## Development Constraints

| Requirement | Choice | Target Cost |
|-------------|--------|-------------|
| Code Editor | VS Code | ₹0 |
| Frontend | React + Vite | ₹0 |
| Backend | Node.js + Express | ₹0 |
| AI | Gemini API Free Tier | ₹0 (within quota) |
| Database | SQLite | ₹0 |
| Version Control | Git + GitHub Free | ₹0 |
| Hosting | Local machine | ₹0 |

**Zero-cost development** — no paid infrastructure during prototype.

---

## Success Criteria (MVP)

CustomerX v1.0 succeeds if it demonstrates this complete loop:

**Scenario → Autonomous AI Customer → Human Support Agent → Dynamic Conversation → End Simulation → AI Evaluation → Saved Report**

The AI customer must:
- Behave consistently
- Respond to actual support messages
- Remember scenario facts
- Pursue a clear objective

The evaluator must:
- Provide structured, evidence-based assessment
- Distinguish objective completion from quality scores

---

## Project Status

| Aspect | Status |
|--------|--------|
| Specification | ✅ Complete (this document + handoff) |
| Architecture | ✅ Defined |
| Database Schema | ✅ Designed |
| API Contracts | ✅ Specified |
| Development Plan | ✅ 48-hour sprint planned |
| Implementation | 🎯 Not started |

---

## Quick Links
- [Requirements](REQUIREMENTS.md)
- [System Architecture](SYSTEM_ARCHITECTURE.md)
- [Database Schema](DATABASE_SCHEMA.md)
- [API Contracts](API_CONTRACTS.md)
- [Development Roadmap](DEVELOPMENT_ROADMAP.md)

---

## Changelog
| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-09 | Initial project overview from developer handoff |