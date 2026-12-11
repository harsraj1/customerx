# CustomerX --- Product Requirements & Developer Handoff

**Document type:** Product overview, MVP specification, technical
handoff and 48-hour build plan\
**Product name:** CustomerX (working name)\
**Version target:** v1.0 --- text-based MVP\
**AI provider:** Google Gemini API\
**Development target:** 2 days / 48 hours\
**Deployment target:** Local development first\
**Cost target:** Zero-cost tools and free-tier API usage, within
applicable quotas

------------------------------------------------------------------------

## 1. Executive summary

CustomerX is an AI-powered customer simulation and testing platform. It
allows developers and businesses to test customer-support systems by
interacting with realistic, autonomous AI customers.

The AI in CustomerX plays the **customer**, not the support agent. A
human support representative acts as the support agent in v1.0 by typing
responses into a chat interface. CustomerX's AI customer responds
naturally to those messages, remembers the scenario and conversation,
pursues a defined objective, and reacts appropriately to unsuitable or
incomplete solutions.

When the simulation ends, a separate AI evaluation engine analyses the
transcript and produces a structured report about the support agent's
performance.

**Core product promise:** Test customer support with realistic AI
customers before real customers encounter the system.

**Positioning / tagline:**\
"AI Customers. Real Conversations. Measurable Experiences."

CustomerX should be treated as a B2B testing product, not as a
customer-facing support chatbot.

------------------------------------------------------------------------

## 2. The problem

Companies building chatbots, AI voice agents and customer-support
systems need to know whether their systems can handle real-world
customer interactions.

Examples include:

-   A customer wants to cancel a subscription.
-   An air conditioner is not cooling and is still under warranty.
-   A laptop arrives damaged.
-   The wrong product is delivered.
-   A refund has not arrived.
-   A customer requests a refund after the return window.
-   A customer is frustrated because a complaint has not been resolved.
-   A customer rejects the first proposed solution and negotiates for
    another.

Current testing often relies on manual testing, fixed scripts or team
members acting as customers. These methods can be time-consuming,
repetitive and limited in scenario variety. Fixed scripts are especially
weak at testing unexpected questions, negotiation and changing customer
behaviour.

CustomerX aims to make these tests easier to create, repeat and
evaluate.

------------------------------------------------------------------------

## 3. Product solution

A user creates or selects a customer complaint scenario. CustomerX turns
that scenario into an AI customer with a defined personality and goal.

The human support agent then chats with that AI customer. The AI
customer must respond dynamically to the support agent's actual messages
rather than follow a fixed sequence of scripted lines.

At the end, CustomerX evaluates the interaction against the scenario's
expected outcome and an explicit evaluation rubric.

### Main workflow

1.  User opens CustomerX.
2.  User selects a predefined scenario or creates a custom one.
3.  User configures the customer persona, language, difficulty and
    objective.
4.  User starts a simulation.
5.  Gemini generates the first customer message.
6.  Human support agent replies in the chat interface.
7.  CustomerX generates the next customer response using the scenario,
    state and conversation history.
8.  The interaction continues until the objective is achieved, a valid
    stopping condition occurs, or the turn limit is reached.
9.  User ends the simulation if needed.
10. The evaluator analyses the transcript and generates a report.
11. User can revisit the transcript and report in simulation history.

------------------------------------------------------------------------

## 4. Target users and initial market

CustomerX is intended for businesses and developers who build, operate
or evaluate customer-support systems.

Potential customer segments:

  -----------------------------------------------------------------------
  Segment                             Potential use
  ----------------------------------- -----------------------------------
  AI customer-support startups        Test their AI agents with varied
                                      customer behaviours

  AI voice-agent developers           Prepare and validate customer
                                      scenarios before voice integration

  Chatbot developers                  Test conversational quality and
                                      edge cases

  SaaS companies                      Test support workflows

  E-commerce companies                Test delivery, return and refund
                                      scenarios

  BPOs and call centres               Train and evaluate human support
                                      teams

  Customer experience teams           Measure support quality
  -----------------------------------------------------------------------

### Recommended initial beachhead

Start with startups and developers building AI customer-support agents.
They are likely to understand the value of repeatable conversation
testing and can provide technical feedback.

The first version will not connect to an external support AI. The
support agent is a human typing in the CustomerX chat interface. API
integration with external AI support agents is a later version.

------------------------------------------------------------------------

## 5. Product boundary and version roadmap

### Version 1.0 --- Text-based MVP (build now)

Included:

-   Scenario builder with predefined scenarios.
-   Customer persona selection.
-   Autonomous Gemini-powered AI customer.
-   Human support agent chat interface.
-   Conversation history and structured state.
-   End simulation control.
-   AI-generated evaluation report.
-   Local persistence of scenarios, messages, conversations and reports.
-   Simulation history.

Not included:

-   Speech-to-text.
-   Text-to-speech.
-   Voice generation.
-   Telephony or phone calls.
-   AI-to-AI autonomous testing.
-   External support-agent API integration.
-   Payments or subscriptions.
-   Enterprise multi-tenancy.
-   Complex authentication and role management.
-   Multilingual support.
-   Advanced analytics or benchmarking.

### Future roadmap

  -----------------------------------------------------------------------
  Version                             Planned capability
  ----------------------------------- -----------------------------------
  v1.0                                Text AI customer, human support
                                      agent, evaluator and reports

  v2.0                                AI-to-AI testing by connecting
                                      external support-agent APIs

  v3.0                                Voice generation and speech
                                      recognition

  v4.0                                Autonomous testing through
                                      explicitly authorized test phone
                                      numbers and telephony integrations
  -----------------------------------------------------------------------

**Important:** Voice and telephony are future plans only. Do not build
or imply that they exist in v1.0.

------------------------------------------------------------------------

## 6. Functional requirements for v1.0

### 6.1 Scenario builder

The user must be able to configure a scenario.

Suggested fields:

  Field                  Example
  ---------------------- ----------------------------------
  Scenario name          AC Not Cooling
  Company / brand        CoolAir (fictional)
  Product                Air Conditioner
  Complaint              AC is not cooling
  Purchase age           15 days
  Warranty               Active
  Customer persona       Frustrated
  Customer objective     Get a free technician visit
  Language               English
  Difficulty             Medium
  Optional test policy   Warranty covers technician visit

Requirements:

-   Provide at least three predefined scenarios.
-   Allow the user to create a custom scenario if time permits.
-   Validate required fields.
-   Store the scenario so it can be reused.
-   Pass the scenario data to the AI engine as structured input.

### 6.2 Initial predefined scenarios

**Scenario A --- Subscription cancellation**

-   Product/service: Streaming subscription.
-   Complaint: Customer no longer wants the subscription.
-   Objective: Obtain clear cancellation confirmation.
-   Possible support behaviour: The agent offers a retention discount.
-   Expected AI behaviour: Customer may reject the offer and insist on
    cancellation.

**Scenario B --- AC not cooling**

-   Product: Air conditioner.
-   Complaint: AC is not cooling properly.
-   Purchase age: 15 days.
-   Warranty: Active.
-   Objective: Arrange a free technician visit.
-   Possible support behaviour: Agent asks troubleshooting questions or
    offers a paid visit.
-   Expected AI behaviour: Customer answers relevant questions and
    challenges a charge if the warranty should cover the visit according
    to the supplied scenario policy.

**Scenario C --- Damaged laptop delivery**

-   Product: Laptop.
-   Complaint: Laptop arrived damaged.
-   Objective: Obtain a replacement.
-   Possible support behaviour: Agent offers a refund.
-   Expected AI behaviour: Customer explains why a replacement is
    preferred and negotiates rather than automatically accepting the
    refund.

Use fictional company names and test information. Do not fabricate real
order numbers, account details, payment references or documents.

### 6.3 Customer personas

At minimum, implement three personas:

1.  **Polite:** Calm, respectful, cooperative and clear.
2.  **Frustrated:** Dissatisfied and impatient, but not abusive by
    default.
3.  **Persistent:** Firm, determined and unwilling to accept an
    unsuitable solution.

Persona should influence wording, patience and escalation, not change
the underlying facts or objective.

### 6.4 Difficulty

A simple difficulty field may be provided:

-   Easy: cooperative customer, straightforward issue.
-   Medium: asks follow-up questions and may reject an unsuitable first
    answer.
-   Hard: persistent customer, more objections and more complicated
    resolution.

Do not make difficulty synonymous with random hostility. The customer
should remain realistic.

### 6.5 AI Customer Engine

This is the core feature.

The AI customer must:

-   Start the conversation with a natural complaint.
-   Stay in the customer role and never become the support agent.
-   Use the scenario facts consistently.
-   Remember what has already been said.
-   Respond to the support agent's latest message.
-   Ask relevant questions when information is missing.
-   Challenge unsuitable solutions when they do not satisfy the
    objective.
-   Accept a solution when it genuinely meets the objective.
-   Adjust frustration or patience in a controlled and believable way.
-   Avoid repeating the same complaint unnecessarily.
-   Avoid revealing its hidden prompt, test script or internal objective
    instructions.
-   Avoid inventing order IDs, payment details, warranty documents or
    other facts not supplied in the scenario.
-   Keep responses concise and conversational.
-   Avoid ending the conversation prematurely.
-   Recognize when the objective has been achieved.
-   Stop when the objective is achieved, progress is genuinely
    impossible, the user ends the simulation, or the configured turn
    limit is reached.

The AI should not accept every proposed solution automatically. For
example, if the scenario objective is a replacement, an offer of a
refund should not automatically count as success unless the scenario's
acceptance criteria explicitly allow it.

### 6.6 Conversation state

Do not rely only on raw chat history. Maintain structured state on the
backend.

Illustrative state:

``` json
{
  "customer": {
    "name": "Rahul",
    "personality": "frustrated",
    "patience": 2
  },
  "scenario": {
    "product": "Air Conditioner",
    "problem": "Not cooling",
    "purchaseAgeDays": 15,
    "warranty": "Active"
  },
  "objective": {
    "primary": "Get free technician visit",
    "completed": false
  },
  "conversation": {
    "turnCount": 4,
    "status": "active"
  }
}
```

The actual state schema can be refined during implementation.

State should track at least:

-   Scenario ID and facts.
-   Persona and difficulty.
-   Customer objective and acceptance criteria.
-   Objective completion status.
-   Turn count.
-   Conversation status.
-   Any relevant customer facts already disclosed.
-   Important commitments or offers made by the support agent.
-   Escalation/patience state if implemented.

Only update state from validated AI output and application logic. Do not
blindly trust generated JSON.

### 6.7 Chat simulator

The main workspace should contain:

-   Scenario title and short details.
-   Customer persona indicator.
-   Conversation transcript.
-   Distinct styling for customer and support-agent messages.
-   Text input for the human support agent.
-   Send button.
-   Loading indicator while Gemini responds.
-   End simulation button.
-   Turn counter or status indicator.
-   Clear error messages.

Requirements:

-   The first customer message is generated when a simulation starts.
-   The human enters a support response.
-   Backend sends the latest message plus relevant conversation
    history/state to Gemini.
-   The next customer response is displayed.
-   Messages are persisted.
-   Prevent accidental duplicate submissions.
-   Disable or guard the send action while a response is pending.
-   Handle API errors without losing the existing transcript.
-   Keep the conversation available after it ends.

### 6.8 Simulation ending

A simulation may end when:

-   The customer objective has been achieved.
-   The customer cannot make further progress for a valid reason.
-   The user manually ends the simulation.
-   A maximum turn count is reached.

Do not allow the model alone to make an unchecked decision to mark a
goal complete. Use scenario-specific acceptance criteria and validate
the completion result. The evaluator should independently review whether
the transcript supports the claimed outcome.

### 6.9 AI Evaluation Engine

The evaluator is a separate responsibility from the AI Customer Engine.

Inputs:

-   Scenario and expected outcome.
-   Full conversation transcript.
-   Supplied test policies, if any.
-   Evaluation rubric.

It should assess:

  -----------------------------------------------------------------------
  Dimension                           What it measures
  ----------------------------------- -----------------------------------
  Issue understanding                 Did the support agent understand
                                      the complaint?

  Communication                       Were responses clear and relevant?

  Professionalism                     Was the agent respectful and
                                      appropriate?

  Resolution effectiveness            Did the agent provide a useful
                                      solution?

  Policy compliance                   Did the agent follow the supplied
                                      test policies?
  -----------------------------------------------------------------------

Also report objective completion separately from the quality score.

Suggested output:

``` json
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
  "strengths": [
    "Professional communication"
  ],
  "improvements": [
    "Did not confirm the technician visit"
  ],
  "summary": "The agent understood the complaint but did not achieve the customer's objective."
}
```

These scores are illustrative only.

Evaluator requirements:

-   Return structured JSON.
-   Validate output on the backend.
-   Scores must be within 0--100.
-   Include a short summary, strengths and improvements.
-   Include evidence from the transcript for important findings.
-   Do not invent company policies.
-   Only judge policy compliance against policies supplied in the
    scenario.
-   Distinguish transcript evidence from inference.
-   Do not claim objective success merely because the conversation
    ended.
-   If evidence is insufficient, say so rather than guessing.

### 6.10 Simulation history and reports

Persist and display:

-   Scenario name.
-   Creation or run date.
-   Persona.
-   Conversation status.
-   Turn count.
-   Evaluation score, if available.
-   Objective completion status.
-   Transcript.
-   Evaluation report.

For the two-day MVP, a simple history page is sufficient.

------------------------------------------------------------------------

## 7. User interface / pages

The MVP should have a clean, professional SaaS interface. Prioritize
clarity and usability over elaborate animation.

### Page 1 --- Dashboard

-   CustomerX name and navigation.
-   Start new simulation action.
-   Recent simulations.
-   Basic counts, such as total simulations and completed simulations,
    if easily available.

### Page 2 --- Scenarios

-   List predefined scenarios.
-   Create custom scenario form, if time permits.
-   Scenario summary and objective.
-   Start simulation action.

### Page 3 --- New simulation

-   Select scenario.
-   Select persona.
-   Select difficulty.
-   Confirm objective and language.
-   Start simulation.

### Page 4 --- Chat simulator

-   Scenario details.
-   Customer persona.
-   Conversation messages.
-   Human support input.
-   Send and end controls.
-   Loading and error states.

### Page 5 --- Evaluation report

-   Overall quality score.
-   Objective achieved / not achieved.
-   Dimension scores.
-   Strengths.
-   Areas for improvement.
-   Summary and transcript access.

### Page 6 --- Simulation history

-   Previous simulation list.
-   Open transcript.
-   Open report.

For the two-day build, these may be implemented as simple React pages or
views. Do not build a complex routing or design system unless it is
already available.

------------------------------------------------------------------------

## 8. Technical architecture

### Recommended stack

  Layer              Technology          Purpose
  ------------------ ------------------- ------------------------------------
  Frontend           React               UI
  Build tool         Vite                Frontend development
  Styling            Tailwind CSS        Styling
  Backend            Node.js             Runtime
  API framework      Express             REST APIs
  AI provider        Google Gemini API   Customer generation and evaluation
  Official SDK       `@google/genai`     Gemini JavaScript integration
  Database           SQLite              Local persistence
  Database package   `better-sqlite3`    SQLite access
  Validation         Zod                 Validate requests and AI output
  Icons              Lucide React        UI icons
  Version control    Git and GitHub      Source control

Keep the implementation simple. A full enterprise architecture is not
required.

### High-level architecture

``` text
React + Vite frontend
        |
        | HTTP / REST
        v
Node.js + Express backend
        |
        +---- Scenario module
        |
        +---- Conversation module
        |
        +---- Customer Engine
        |         |
        |         v
        |     Gemini API
        |
        +---- Evaluation Engine
        |         |
        |         v
        |     Gemini API
        |
        +---- SQLite database
```

The frontend must never call Gemini directly. All Gemini requests must
go through the backend so the API key remains private.

### Suggested folder structure

``` text
customerx/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   └── hooks/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── gemini.js
│   │   ├── modules/
│   │   │   ├── scenarios/
│   │   │   ├── conversations/
│   │   │   ├── evaluation/
│   │   │   └── reports/
│   │   ├── services/
│   │   │   └── ai-engine/
│   │   │       ├── customer.engine.js
│   │   │       ├── evaluator.engine.js
│   │   │       ├── prompt.builder.js
│   │   │       └── gemini.service.js
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── controllers/
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

This is a suggested structure, not a requirement to create every file
immediately. Keep the actual structure proportionate to the two-day
deadline.

------------------------------------------------------------------------

## 9. Gemini API integration

Use Google's official JavaScript SDK:

``` bash
npm install @google/genai dotenv
```

Backend `.env` example:

``` env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=your_selected_model
PORT=5000
```

Example initialization:

``` javascript
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});
```

Select a Gemini model that is currently available to the API key and
eligible for the intended free tier. Do not hardcode an assumed model
name until availability and quota have been checked in Google AI Studio
and the current Gemini documentation.

Implementation principles:

-   Keep Gemini calls inside a reusable backend service.
-   Keep customer and evaluator prompts separate.
-   Use structured output where supported, and validate all output.
-   Handle quota exhaustion, rate limits, network failures and malformed
    responses.
-   Set sensible request timeouts and turn limits.
-   Avoid unnecessary API calls.
-   Do not expose API keys in frontend code, logs, public repositories
    or client-visible errors.
-   Add `.env` to `.gitignore`.
-   Use fictional data during development.

Free-tier access is subject to Google's current model availability,
quotas, rate limits and terms. Zero API spend is a target, not a
guarantee of unlimited usage. Check current terms, quotas and data-use
conditions before using the product with any sensitive or real customer
information.

Official resources:

-   Google AI Studio: https://aistudio.google.com/
-   Gemini API documentation: https://ai.google.dev/gemini-api/docs
-   Gemini API pricing and free tier:
    https://ai.google.dev/gemini-api/docs/pricing
-   JavaScript SDK: https://googleapis.github.io/js-genai/

------------------------------------------------------------------------

## 10. Database design

Use SQLite for the local MVP.

Suggested tables:

### `scenarios`

-   `id`
-   `name`
-   `company`
-   `product`
-   `complaint`
-   `scenario_data` (JSON text for flexible facts)
-   `persona`
-   `difficulty`
-   `objective`
-   `acceptance_criteria`
-   `test_policy`
-   `created_at`

### `conversations`

-   `id`
-   `scenario_id`
-   `status`
-   `turn_count`
-   `state_json`
-   `objective_achieved`
-   `created_at`
-   `ended_at`

### `messages`

-   `id`
-   `conversation_id`
-   `sender` (`customer` or `agent`)
-   `content`
-   `created_at`

### `evaluations`

-   `id`
-   `conversation_id`
-   `overall_score`
-   `objective_achieved`
-   `report_json`
-   `created_at`

A `users` table can be added later. Authentication is out of scope for
the two-day local MVP.

Relationships:

-   One scenario can have many conversations.
-   One conversation has many messages.
-   One conversation can have one evaluation.
-   User ownership can be added in a later version.

------------------------------------------------------------------------

## 11. API endpoints

Suggested REST endpoints:

  -----------------------------------------------------------------------------------
  Method                  Endpoint                            Purpose
  ----------------------- ----------------------------------- -----------------------
  `POST`                  `/api/scenarios`                    Create a scenario

  `GET`                   `/api/scenarios`                    List scenarios

  `GET`                   `/api/scenarios/:id`                Get scenario details

  `POST`                  `/api/conversations/start`          Start a simulation

  `POST`                  `/api/conversations/:id/message`    Submit a support-agent
                                                              message and get the
                                                              next customer response

  `POST`                  `/api/conversations/:id/end`        End a simulation

  `GET`                   `/api/conversations/:id`            Get conversation and
                                                              transcript

  `POST`                  `/api/conversations/:id/evaluate`   Generate evaluation

  `GET`                   `/api/reports/:id`                  Get an evaluation
                                                              report
  -----------------------------------------------------------------------------------

The message endpoint should validate the conversation status, store the
agent message, call the Customer Engine, validate the response/state,
store the customer response, and return the updated conversation.

The evaluation endpoint should only evaluate a completed or explicitly
ended conversation.

------------------------------------------------------------------------

## 12. Two-day implementation plan

The 48-hour deadline is aggressive. Prioritize the complete end-to-end
flow and cut optional features rather than compromising core behaviour.

### Day 1 --- Foundation and AI Customer Engine

**8:00 AM -- 11:00 AM: Project setup**

-   Create repository and folder structure.
-   Set up React + Vite.
-   Set up Express backend.
-   Install dependencies.
-   Configure environment variables.
-   Verify both frontend and backend run locally.

Suggested backend installation:

``` bash
npm init -y
npm install express cors dotenv @google/genai zod better-sqlite3
npm install -D nodemon
```

Suggested frontend setup:

``` bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install lucide-react
```

Install and configure Tailwind using the current official Vite
instructions for the selected Tailwind version.

**11:00 AM -- 1:00 PM: Gemini connection**

-   Create Gemini API key.
-   Store it in backend `.env`.
-   Initialize `@google/genai`.
-   Create a test endpoint or service.
-   Send a simple prompt and receive a response.
-   Verify errors are handled.

**2:00 PM -- 5:00 PM: AI Customer Engine**

-   Build reusable Gemini service.
-   Build prompt builder.
-   Implement customer engine.
-   Add three personas.
-   Add three predefined scenarios.
-   Generate initial customer message.
-   Generate customer response to a support-agent message.
-   Enforce customer-only role and concise responses.

**5:00 PM -- 8:00 PM: Conversation management**

-   Start conversation endpoint.
-   Message endpoint.
-   End conversation endpoint.
-   Store messages and scenario state.
-   Maintain relevant history.
-   Add turn limit and status checks.
-   Test dynamic interactions.

**Day 1 deliverable:** A working backend simulation in which a human can
send support messages and Gemini responds as a consistent customer
across the initial scenarios.

### Day 2 --- Frontend, evaluation and integration

**8:00 AM -- 11:00 AM: Frontend**

Build:

-   Dashboard.
-   Scenario selection and configuration.
-   New simulation view.
-   Chat interface.
-   Basic navigation.

**11:00 AM -- 2:00 PM: Frontend/backend integration**

-   Connect React to Express.
-   Start simulations from the UI.
-   Display customer messages.
-   Submit support-agent replies.
-   Show loading and error states.
-   End simulations.
-   Display the transcript.

**2:00 PM -- 4:00 PM: Evaluation engine**

-   Build separate evaluator prompt.
-   Send scenario, rubric and transcript to Gemini.
-   Parse and validate structured output.
-   Calculate/display scores and objective status.
-   Generate strengths, improvements and summary.

**4:00 PM -- 6:00 PM: Persistence and reports**

-   Save scenarios.
-   Save conversations.
-   Save messages.
-   Save evaluations.
-   Build report view.
-   Build simple simulation history.

**6:00 PM -- 8:00 PM: Testing and demo**

-   Test the complete flow.
-   Fix blocking bugs.
-   Test invalid input and Gemini failures.
-   Verify transcript persistence.
-   Verify evaluation output.
-   Update README.
-   Record a short demo.

### Day 2 completion definition

The MVP is complete when a developer can:

1.  Open CustomerX locally.
2.  Select a scenario.
3.  Choose a customer persona.
4.  Start a simulation.
5.  Receive a Gemini-generated customer complaint.
6.  Reply as a human support agent.
7.  Continue a realistic conversation.
8.  End the simulation.
9.  Generate an evaluation report.
10. Reopen the transcript and report.

------------------------------------------------------------------------

## 13. Acceptance criteria and test cases

Test the following before declaring v1.0 demonstrable.

  -----------------------------------------------------------------------
  Test                                Expected result
  ----------------------------------- -----------------------------------
  Start a scenario                    AI customer generates an
                                      appropriate opening complaint

  Agent asks a relevant question      Customer answers using scenario
                                      facts

  Agent offers unsuitable solution    Customer challenges or rejects it
                                      with a reason

  Agent offers acceptable solution    Customer accepts if acceptance
                                      criteria are met

  Agent ignores complaint             Customer follows up naturally

  Agent repeats a question            Customer can point out that it has
                                      already answered

  Conversation reaches turn limit     Simulation stops safely

  User ends simulation                Conversation status changes to
                                      ended

  Gemini API returns an error         User sees a useful error and
                                      existing transcript is preserved

  Evaluation runs                     Structured report is saved and
                                      displayed

  Previous simulation is opened       Correct transcript and report are
                                      retrieved
  -----------------------------------------------------------------------

### Initial quality targets

These are internal hypotheses, not industry benchmarks:

-   At least three fully working scenarios.
-   At least three usable personas.
-   At least 25 test conversations after the MVP is built.
-   90% scenario completion target.
-   85% correct objective-evaluation target.
-   No major contradiction in the tested conversation set.
-   Complete end-to-end demo without manual database edits.

------------------------------------------------------------------------

## 14. UI/UX direction

The UI should look like a polished developer-focused SaaS application.

Suggested design direction:

-   Dark charcoal or navy base theme.
-   Clear typography and hierarchy.
-   Subtle borders and restrained accent colours.
-   Minimal gradients.
-   Consistent spacing.
-   Clear customer vs support-agent message styling.
-   Visible loading and error states.
-   Responsive layout.
-   Simple navigation.

Do not spend the two-day sprint building elaborate animations. A clean,
functional chat and report interface is more important.

------------------------------------------------------------------------

## 15. Zero-cost development constraints

The goal is to use free tools and avoid paid infrastructure during the
prototype.

  Requirement       Choice                            Target cost
  ----------------- ------------------------- -------------------
  Code editor       VS Code                                    ₹0
  Frontend          React + Vite                               ₹0
  Backend           Node.js + Express                          ₹0
  AI                Gemini API free tier          ₹0 within quota
  Database          SQLite                                     ₹0
  Version control   Git + GitHub Free                          ₹0
  Hosting           Local machine initially     ₹0 hosting charge

Notes:

-   Free-tier API limits can change.
-   Local development still uses the developer's computer and
    electricity.
-   Do not assume unlimited Gemini requests.
-   Monitor usage and avoid redundant calls.
-   Do not use real customer personal data in free-tier testing without
    reviewing the provider's data-use terms and obtaining appropriate
    authorization.
-   No paid API, paid hosting, speech engine or telephony engine is
    required for v1.0.

------------------------------------------------------------------------

## 16. Security, privacy and responsible testing

CustomerX is a testing platform. Testing must happen in environments and
against systems for which the user has authorization.

For v1.0:

-   Use fictional customer identities and fictional scenario data.
-   Keep Gemini API keys on the backend.
-   Never commit `.env`.
-   Avoid logging secrets.
-   Validate all user input and AI output.
-   Do not send real customer personal or payment data to the model.
-   Clearly label simulations as tests.
-   Store only the data needed for the prototype.

For future external-agent and telephone integrations, only connect to
authorized test systems, test accounts and test numbers. Do not make
deceptive fake complaints to unsuspecting companies or impersonate real
customers.

------------------------------------------------------------------------

## 17. Risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  AI repeats itself                   Include relevant history and state;
                                      test repetition cases

  AI contradicts scenario facts       Maintain structured state and
                                      validate outputs

  AI accepts every offer              Define explicit objective and
                                      acceptance criteria

  Conversation never ends             Add turn limit and clear stopping
                                      rules

  Gemini quota is exhausted           Track usage, reduce unnecessary
                                      calls and handle quota errors

  AI evaluator is inaccurate          Use explicit rubric, transcript
                                      evidence and human review

  API key is exposed                  Backend-only integration and `.env`
                                      protection

  Scope grows beyond 48 hours         Freeze MVP scope and postpone
                                      optional features

  UI consumes too much time           Prioritize functional screens over
                                      polish
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 18. What to postpone

Do not implement these during the 48-hour sprint:

-   Login and registration.
-   Multi-user workspace.
-   Role-based access control.
-   Billing and subscriptions.
-   Team management.
-   External support-agent API integrations.
-   Autonomous AI-to-AI tests.
-   Voice and telephony.
-   Speech-to-text and text-to-speech.
-   Advanced analytics.
-   Large scenario marketplace.
-   Multilingual simulation.
-   Production cloud deployment.

If time runs short, preserve this priority order:

1.  Gemini customer conversation works.
2.  Conversation state/history works.
3.  Human can interact through the UI.
4.  Evaluation works.
5.  Results persist.
6.  UI polish and optional features.

------------------------------------------------------------------------

## 19. Future business direction

Potential long-term customers:

-   AI customer-support startups.
-   AI voice-agent developers.
-   Conversational AI developers.
-   SaaS businesses.
-   E-commerce support teams.
-   BPOs and call centres.

Possible future monetization hypotheses (not validated pricing):

  Plan           Hypothetical price
  ------------ --------------------
  Free                           ₹0
  Developer              ₹999/month
  Startup              ₹4,999/month
  Business            ₹14,999/month
  Enterprise                 Custom

Pricing should only be decided after user interviews, pilot feedback and
actual cost measurement. Free Gemini usage should not be assumed to
support commercial scale.

### Initial validation plan after MVP

-   Interview around 15 potential users.
-   Show the prototype to at least five people.
-   Seek two pilot partners.
-   Run at least 25 realistic test conversations.
-   Observe whether developers return to use the product.
-   Ask whether the platform catches issues their current testing
    misses.
-   Measure whether its reports are useful and credible.

The strongest validation signal is repeat usage, not simply positive
feedback.

------------------------------------------------------------------------

## 20. Definition of success

CustomerX v1.0 is successful as a prototype if it demonstrates this
complete loop:

**Scenario → Autonomous AI Customer → Human Support Agent → Dynamic
Conversation → End Simulation → AI Evaluation → Saved Report**

The AI customer must behave consistently, respond to the actual support
messages, remember the scenario, and pursue a clear objective. The
evaluator must provide a structured, evidence-based assessment.

The first milestone is not a large platform. It is one convincing,
repeatable customer simulation that works from beginning to end.

------------------------------------------------------------------------

## 21. Developer handoff: implementation instructions

Please build the v1.0 scope described in this document, prioritizing a
working end-to-end application within the 48-hour target.

Implementation expectations:

1.  Use React + Vite for the frontend and Node.js + Express for the
    backend.
2.  Use Google's official `@google/genai` JavaScript SDK for Gemini.
3.  Keep the Gemini API key exclusively on the backend.
4.  Use SQLite for local persistence.
5.  Separate the AI Customer Engine from the AI Evaluation Engine.
6.  Keep scenario facts, conversation history and state structured.
7.  Validate model output before saving or displaying it.
8.  Build the human-support-agent chat flow first.
9.  Keep voice, telephony and AI-to-AI integrations out of v1.0.
10. Provide clear setup instructions in the README, including
    environment variables and commands to run frontend and backend.
11. Include sensible loading, error and empty states.
12. Test the full workflow before adding optional features.

**Do not generate a large amount of code before verifying the
architecture and the first Gemini API call. Build in small milestones
and keep the application runnable after each milestone.**

------------------------------------------------------------------------

## 22. Final product statement

CustomerX is an AI customer simulation and support-testing platform. It
creates realistic customer interactions that challenge support agents,
exposes weaknesses in customer-support workflows, and evaluates the
quality and effectiveness of the responses.

**CustomerX --- AI Customers. Real Conversations. Measurable
Experiences.**
