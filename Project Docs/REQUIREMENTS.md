# CustomerX — Requirements Specification

## Document Control
- **Version:** 1.0 (MVP)
- **Status:** Approved for 48-hour sprint
- **Scope:** Text-based AI customer simulation with human support agent

---

## 1. Functional Requirements

### 1.1 Scenario Management

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-SC-01 | System shall provide at least 3 predefined scenarios | Must | Subscription, AC Repair, Damaged Laptop |
| FR-SC-02 | System shall allow user to select a scenario | Must | Via scenario list page |
| FR-SC-03 | System shall allow user to configure persona, difficulty, language | Must | 3 personas × 3 difficulties × 1 language (EN) |
| FR-SC-04 | System shall validate required scenario fields | Must | Name, company, product, complaint, persona, difficulty, objective |
| FR-SC-05 | System shall store scenarios for reuse | Must | SQLite persistence |
| FR-SC-06 | System shall pass scenario data to AI engine as structured input | Must | JSON via prompt builder |
| FR-SC-07 | System shall support custom scenario creation | Should | If time permits in sprint |

**Scenario Fields:**
| Field | Type | Required | Example |
|-------|------|----------|---------|
| name | string | Yes | "AC Not Cooling" |
| company | string | Yes | "CoolAir" |
| product | string | Yes | "Air Conditioner" |
| complaint | string | Yes | "AC is not cooling properly" |
| scenarioData | JSON | No | `{purchaseAgeDays: 15, warranty: "Active"}` |
| persona | enum | Yes | polite / frustrated / persistent |
| difficulty | enum | Yes | easy / medium / hard |
| objective | string | Yes | "Arrange free technician visit" |
| acceptanceCriteria | string/JSON | No | Success conditions |
| testPolicy | string/JSON | No | Company policies for evaluation |

---

### 1.2 AI Customer Engine

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-AI-01 | AI customer shall generate opening complaint when simulation starts | Must | First message |
| FR-AI-02 | AI customer shall stay in customer role, never become support agent | Must | Enforced via system prompt |
| FR-AI-03 | AI customer shall use scenario facts consistently | Must | No hallucinated order IDs, warranty docs |
| FR-AI-04 | AI customer shall remember conversation history | Must | Structured state + recent messages |
| FR-AI-05 | AI customer shall respond to support agent's latest message | Must | Dynamic, not scripted |
| FR-AI-06 | AI customer shall ask relevant questions when information missing | Must | Natural follow-up |
| FR-AI-07 | AI customer shall challenge unsuitable solutions | Must | Per objective & acceptance criteria |
| FR-AI-08 | AI customer shall accept solutions meeting objective | Must | Validate against criteria |
| FR-AI-09 | AI customer shall adjust frustration/patience realistically | Must | Controlled, believable |
| FR-AI-10 | AI customer shall avoid unnecessary repetition | Must | Track disclosed facts |
| FR-AI-11 | AI customer shall not reveal hidden prompt/objective | Must | Security boundary |
| FR-AI-12 | AI customer shall not invent facts not in scenario | Must | Guardrails in prompt |
| FR-AI-13 | AI customer shall keep responses concise and conversational | Must | Max ~3 sentences |
| FR-AI-14 | AI customer shall not end conversation prematurely | Must | Until objective, limit, or user |
| FR-AI-15 | AI customer shall recognize objective achievement | Must | Structured state update |
| FR-AI-16 | AI customer shall stop at: objective met, no progress, user ends, turn limit | Must | Multiple stop conditions |

**Persona Behaviors:**
| Persona | Patience | Escalation | Tone |
|---------|----------|------------|------|
| Polite | High | Low | Calm, respectful |
| Frustrated | Medium | Medium | Impatient, direct |
| Persistent | Low | High | Firm, unyielding |

**Difficulty Modifiers:**
| Difficulty | Cooperation | Objections | Complexity |
|------------|-------------|------------|------------|
| Easy | High | Low | Simple |
| Medium | Medium | Medium | Moderate |
| Hard | Low | High | Complex |

---

### 1.3 Conversation Management

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-CV-01 | System shall maintain structured conversation state | Must | JSON in database |
| FR-CV-02 | State shall track: scenario, persona, objective, turn count, status | Must | See state schema |
| FR-CV-03 | State shall track disclosed facts & agent commitments | Should | For consistency |
| FR-CV-04 | System shall persist all messages (customer + agent) | Must | SQLite messages table |
| FR-CV-05 | System shall enforce turn limit (default 20, max 50) | Must | Configurable per conversation |
| FR-CV-06 | System shall validate conversation status before each turn | Must | Active only |
| FR-CV-07 | System shall handle Gemini API errors without losing transcript | Must | Graceful degradation |
| FR-CV-08 | System shall prevent duplicate message submissions | Must | UI + backend guard |
| FR-CV-09 | System shall disable send while response pending | Must | Loading state |

---

### 1.4 Chat Simulator UI

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-UI-01 | Display scenario title and key details | Must | Company, product, complaint |
| FR-UI-02 | Display customer persona indicator | Must | Visual badge |
| FR-UI-03 | Display conversation transcript | Must | Chronological |
| FR-UI-04 | Distinct styling for customer vs agent messages | Must | Color/alignment/bubble |
| FR-UI-05 | Text input for human support agent | Must | Multi-line, enter to send |
| FR-UI-06 | Send button with loading state | Must | Disabled during API call |
| FR-UI-07 | End simulation button | Must | Confirmation dialog |
| FR-UI-08 | Turn counter / status indicator | Must | Live update |
| FR-UI-09 | Clear error messages for API failures | Must | Toast/inline |
| FR-UI-10 | Loading indicator during Gemini response | Must | Skeleton/spinner |

---

### 1.5 Simulation Ending

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-SE-01 | Simulation ends when objective achieved | Must | Validated, not model-only |
| FR-SE-02 | Simulation ends when no valid progress possible | Must | Deadlock detection |
| FR-SE-03 | Simulation ends when user manually ends | Must | End button |
| FR-SE-04 | Simulation ends when turn limit reached | Must | Configurable |
| FR-SE-05 | System shall not allow model to unilaterally mark goal complete | Must | Acceptance criteria validation |
| FR-SE-06 | Evaluator shall independently verify objective completion | Must | Separate evaluation pass |

---

### 1.6 AI Evaluation Engine

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-EV-01 | Evaluator shall be separate from customer engine | Must | Different prompt, different call |
| FR-EV-02 | Input: scenario, expected outcome, transcript, policies, rubric | Must | Full context |
| FR-EV-03 | Assess: Issue Understanding, Communication, Professionalism, Resolution, Policy Compliance | Must | 5 dimensions |
| FR-EV-04 | Report objective completion separately from quality score | Must | Boolean + 0-100 |
| FR-EV-05 | Output structured JSON with scores, strengths, improvements, summary | Must | Validated schema |
| FR-EV-06 | Scores must be 0-100 integers | Must | Validation |
| FR-EV-07 | Include transcript evidence for key findings | Must | Quote + interpretation |
| FR-EV-08 | Do not invent company policies | Must | Only judge against supplied policies |
| FR-EV-09 | Distinguish evidence from inference | Must | Explicit in output |
| FR-EV-10 | Do not claim objective success merely because conversation ended | Must | Independent assessment |
| FR-EV-11 | If evidence insufficient, state so rather than guess | Must | Honest uncertainty |

**Evaluation Output Schema:**
```json
{
  "overallScore": 87,
  "objectiveAchieved": false,
  "scores": {
    "issueUnderstanding": 95,
    "communication": 90,
    "professionalism": 92,
    "resolution": 72,
    "policyCompliance": 86
  },
  "strengths": ["string"],
  "improvements": ["string"],
  "summary": "string",
  "evidence": [
    { "dimension": "string", "quote": "string", "interpretation": "string" }
  ]
}
```

---

### 1.7 Simulation History & Reports

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-HS-01 | Persist: scenario name, date, persona, status, turn count, scores, objective | Must | All conversation data |
| FR-HS-02 | Display history list with key metadata | Must | Dashboard/history page |
| FR-HS-03 | Allow opening full transcript | Must | Read-only view |
| FR-HS-04 | Allow opening evaluation report | Must | Formatted display |
| FR-HS-05 | Simple pagination for history | Should | Limit 20 per page |

---

## 2. Non-Functional Requirements

### 2.1 Performance

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-PERF-01 | Gemini API response time (p95) | < 10 seconds |
| NFR-PERF-02 | End-to-end message round-trip (p95) | < 15 seconds |
| NFR-PERF-03 | Page load time (frontend) | < 2 seconds |
| NFR-PERF-04 | Database query time (p95) | < 50 ms |

### 2.2 Reliability

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-REL-01 | Gemini error handling | Preserve transcript, show user-friendly error |
| NFR-REL-02 | Database integrity | Foreign keys, WAL mode, transactions |
| NFR-REL-03 | API availability (local) | 99% during demo |

### 2.3 Security

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-SEC-01 | Gemini API key never in frontend | Backend-only, `.env` |
| NFR-SEC-02 | `.env` in `.gitignore` | Enforced |
| NFR-SEC-03 | No secrets in logs | Structured logging without keys |
| NFR-SEC-04 | Input validation | Zod schemas on all endpoints |
| NFR-SEC-05 | AI output validation | Parse + validate before persist/display |
| NFR-SEC-06 | Fictional data only | No real PII in scenarios |

### 2.4 Usability

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-USE-01 | Clean, professional SaaS appearance | Dark charcoal/navy theme |
| NFR-USE-02 | Clear customer vs agent message distinction | Visual hierarchy |
| NFR-USE-03 | Visible loading and error states | All async actions |
| NFR-USE-04 | Responsive layout | Mobile usable |
| NFR-USE-05 | Simple navigation | 5 pages max |

### 2.5 Maintainability

| ID | Requirement | Implementation |
|----|-------------|----------------|
| NFR-MNT-01 | Modular backend structure | Modules: scenarios, conversations, evaluation, reports |
| NFR-MNT-02 | Reusable Gemini service | Single service, separate prompts |
| NFR-MNT-03 | Prompt versioning | Separate prompt builder files |
| NFR-MNT-04 | TypeScript (optional) | JSDoc types minimum |

---

## 3. User Interface Requirements

### 3.1 Page Structure

| Page | Route | Purpose |
|------|-------|---------|
| Dashboard | `/` | Overview, start new, recent simulations |
| Scenarios | `/scenarios` | List predefined, create custom, start simulation |
| New Simulation | `/simulate/new` | Configure persona, difficulty, confirm objective |
| Chat Simulator | `/simulate/:id` | Live conversation, input, controls |
| Evaluation Report | `/report/:id` | Scores, strengths, improvements, summary |
| Simulation History | `/history` | List past simulations, open transcript/report |

### 3.2 Design Direction
- **Theme:** Dark charcoal or navy base
- **Typography:** Clear hierarchy, readable
- **Colors:** Subtle borders, restrained accents
- **Gradients:** Minimal
- **Spacing:** Consistent scale
- **Message Bubbles:** Distinct customer (left) vs agent (right)
- **States:** Loading, error, empty all visible
- **Icons:** Lucide React

---

## 4. Data Requirements

### 4.1 Entities
- **Scenario** — Configuration for a customer simulation
- **Conversation** — One simulation session with state
- **Message** — Individual chat entry (customer or agent)
- **Evaluation** — AI-generated assessment of a conversation

### 4.2 Relationships
- Scenario 1:N Conversation
- Conversation 1:N Message
- Conversation 1:1 Evaluation (optional)

### 4.3 Retention
- **MVP:** Local only, no expiration
- **Future:** User-owned, exportable, GDPR-compliant

---

## 5. Integration Requirements

### 5.1 Google Gemini API
- **SDK:** `@google/genai` (official)
- **Model:** Free-tier eligible (verify in AI Studio)
- **Authentication:** API key in backend `.env`
- **Calls:** Customer engine + Evaluation engine (separate)
- **Error Handling:** Quota, rate limit, network, malformed response
- **Timeout:** 30s request, 35s Express

### 5.2 Database
- **Engine:** SQLite (file-based)
- **Driver:** `better-sqlite3` (synchronous)
- **Mode:** WAL for concurrency
- **Location:** `backend/data/customerx.db`

---

## 6. Acceptance Criteria (Definition of Done)

### 6.1 Sprint Completion
The MVP is complete when a developer can:
1. ✅ Open CustomerX locally
2. ✅ Select a scenario
3. ✅ Choose a customer persona
4. ✅ Start a simulation
5. ✅ Receive Gemini-generated customer complaint
6. ✅ Reply as a human support agent
7. ✅ Continue a realistic conversation
8. ✅ End the simulation
9. ✅ Generate an evaluation report
10. ✅ Reopen the transcript and report

### 6.2 Test Cases

| Test | Expected Result |
|------|-----------------|
| Start scenario | AI generates appropriate opening complaint |
| Agent asks relevant question | Customer answers using scenario facts |
| Agent offers unsuitable solution | Customer challenges/rejects with reason |
| Agent offers acceptable solution | Customer accepts if criteria met |
| Agent ignores complaint | Customer follows up naturally |
| Agent repeats question | Customer notes already answered |
| Turn limit reached | Simulation stops safely |
| User ends simulation | Status changes to ended |
| Gemini API error | Useful error, transcript preserved |
| Evaluation runs | Structured report saved and displayed |
| Previous simulation opened | Correct transcript and report retrieved |

### 6.3 Quality Targets (Internal Hypotheses)
- ≥ 3 fully working scenarios
- ≥ 3 usable personas
- ≥ 25 test conversations post-MVP
- 90% scenario completion rate
- 85% correct objective evaluation
- No major contradictions in test set
- Complete end-to-end demo without manual DB edits

---

## 7. Out of Scope (v1.0)

| Feature | Deferred To |
|---------|-------------|
| Login / Registration | v2.0+ |
| Multi-user workspace | v2.0+ |
| Role-based access control | v2.0+ |
| Billing / Subscriptions | v2.0+ |
| Team management | v2.0+ |
| External support-agent API integration | v2.0 |
| Autonomous AI-to-AI tests | v2.0 |
| Voice / Telephony | v3.0 / v4.0 |
| Speech-to-text / Text-to-speech | v3.0 |
| Advanced analytics | v2.0+ |
| Large scenario marketplace | v2.0+ |
| Multilingual simulation | v2.0+ |
| Production cloud deployment | v2.0+ |

---

## 8. Priority Order (If Time Runs Short)

1. Gemini customer conversation works
2. Conversation state/history works
3. Human can interact through UI
4. Evaluation works
5. Results persist
6. UI polish and optional features

---

## 9. Traceability Matrix

| Requirement | Source | Component | Test |
|-------------|--------|-----------|------|
| FR-SC-01 to FR-SC-06 | Handoff §6.1, §6.2 | Scenario module, DB | Scenario CRUD |
| FR-AI-01 to FR-AI-16 | Handoff §6.5 | Customer Engine, Prompt Builder | Conversation quality |
| FR-CV-01 to FR-CV-09 | Handoff §6.6, §6.7 | Conversation module, API | State persistence |
| FR-UI-01 to FR-UI-10 | Handoff §7, §6.7 | Frontend pages | UI walkthrough |
| FR-SE-01 to FR-SE-06 | Handoff §6.8 | Conversation + Evaluation | End conditions |
| FR-EV-01 to FR-EV-11 | Handoff §6.9 | Evaluation Engine | Report quality |
| FR-HS-01 to FR-HS-05 | Handoff §6.10 | History module, DB | History page |

---

## Changelog
| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-09 | Initial requirements from developer handoff |