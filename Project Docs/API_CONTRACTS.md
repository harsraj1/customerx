# CustomerX API Contracts

## Overview
RESTful API for the CustomerX AI customer simulation platform. All endpoints are prefixed with `/api`. The frontend communicates exclusively through these endpoints; direct Gemini API access is restricted to the backend.

**Base URL (development):** `http://localhost:5000/api`

---

## Authentication
**v1.0:** No authentication. Single-user local development only. Authentication and multi-tenancy are planned for future versions.

---

## Endpoints

### Scenarios

#### Create Scenario
```
POST /api/scenarios
```

**Request Body:**
```json
{
  "name": "string (required, max 100)",
  "company": "string (required, max 100)",
  "product": "string (required, max 100)",
  "complaint": "string (required, max 500)",
  "scenarioData": "object (optional, flexible facts)",
  "persona": "string (required, enum: polite|frustrated|persistent)",
  "difficulty": "string (required, enum: easy|medium|hard)",
  "objective": "string (required, max 500)",
  "acceptanceCriteria": "string (optional, max 1000)",
  "testPolicy": "string (optional, max 1000)"
}
```

**Response (201):**
```json
{
  "id": "integer",
  "name": "string",
  "company": "string",
  "product": "string",
  "complaint": "string",
  "scenarioData": "object",
  "persona": "string",
  "difficulty": "string",
  "objective": "string",
  "acceptanceCriteria": "string",
  "testPolicy": "string",
  "createdAt": "ISO 8601 datetime"
}
```

**Errors:**
- `400` - Validation error (Zod schema)
- `500` - Database error

---

#### List Scenarios
```
GET /api/scenarios
```

**Query Parameters:**
- `limit` (optional, default: 50, max: 100)
- `offset` (optional, default: 0)

**Response (200):**
```json
{
  "scenarios": [
    {
      "id": "integer",
      "name": "string",
      "company": "string",
      "product": "string",
      "complaint": "string",
      "persona": "string",
      "difficulty": "string",
      "objective": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ],
  "total": "integer"
}
```

---

#### Get Scenario
```
GET /api/scenarios/:id
```

**Response (200):**
```json
{
  "id": "integer",
  "name": "string",
  "company": "string",
  "product": "string",
  "complaint": "string",
  "scenarioData": "object",
  "persona": "string",
  "difficulty": "string",
  "objective": "string",
  "acceptanceCriteria": "string",
  "testPolicy": "string",
  "createdAt": "ISO 8601 datetime"
}
```

**Errors:**
- `404` - Scenario not found

---

### Conversations

#### Start Conversation
```
POST /api/conversations/start
```

**Request Body:**
```json
{
  "scenarioId": "integer (required)",
  "persona": "string (required, enum: polite|frustrated|persistent)",
  "difficulty": "string (required, enum: easy|medium|hard)",
  "maxTurns": "integer (optional, default: 20, max: 50)"
}
```

**Response (201):**
```json
{
  "id": "integer",
  "scenarioId": "integer",
  "status": "active",
  "turnCount": 1,
  "state": {
    "customer": {
      "name": "string",
      "personality": "string",
      "patience": "integer"
    },
    "scenario": { "..." },
    "objective": {
      "primary": "string",
      "completed": false
    },
    "conversation": {
      "turnCount": 1,
      "status": "active"
    }
  },
  "objectiveAchieved": false,
  "messages": [
    {
      "id": "integer",
      "sender": "customer",
      "content": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ],
  "createdAt": "ISO 8601 datetime"
}
```

**Errors:**
- `400` - Invalid scenario ID or validation error
- `404` - Scenario not found
- `500` - Gemini API error or database error

---

#### Send Message (Get Customer Response)
```
POST /api/conversations/:id/message
```

**Request Body:**
```json
{
  "content": "string (required, max 2000)"
}
```

**Response (200):**
```json
{
  "conversation": {
    "id": "integer",
    "status": "active|completed|ended",
    "turnCount": "integer",
    "state": { "..." },
    "objectiveAchieved": "boolean"
  },
  "messages": [
    {
      "id": "integer",
      "sender": "customer|agent",
      "content": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ],
  "customerResponse": {
    "id": "integer",
    "content": "string",
    "createdAt": "ISO 8601 datetime"
  }
}
```

**Errors:**
- `400` - Conversation not active, empty message, or turn limit reached
- `404` - Conversation not found
- `500` - Gemini API error, validation error, or database error
- `503` - Gemini quota exhausted

---

#### End Conversation
```
POST /api/conversations/:id/end
```

**Response (200):**
```json
{
  "id": "integer",
  "status": "ended",
  "turnCount": "integer",
  "objectiveAchieved": "boolean",
  "endedAt": "ISO 8601 datetime"
}
```

**Errors:**
- `404` - Conversation not found
- `400` - Conversation already ended

---

#### Get Conversation
```
GET /api/conversations/:id
```

**Response (200):**
```json
{
  "id": "integer",
  "scenarioId": "integer",
  "status": "active|completed|ended",
  "turnCount": "integer",
  "state": { "..." },
  "objectiveAchieved": "boolean",
  "messages": [
    {
      "id": "integer",
      "sender": "customer|agent",
      "content": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ],
  "createdAt": "ISO 8601 datetime",
  "endedAt": "ISO 8601 datetime|null"
}
```

**Errors:**
- `404` - Conversation not found

---

### Evaluation

#### Generate Evaluation
```
POST /api/conversations/:id/evaluate
```

**Response (200):**
```json
{
  "id": "integer",
  "conversationId": "integer",
  "overallScore": "integer (0-100)",
  "objectiveAchieved": "boolean",
  "scores": {
    "issueUnderstanding": "integer (0-100)",
    "communication": "integer (0-100)",
    "professionalism": "integer (0-100)",
    "resolution": "integer (0-100)",
    "policyCompliance": "integer (0-100)"
  },
  "strengths": ["string"],
  "improvements": ["string"],
  "summary": "string",
  "evidence": [
    {
      "dimension": "string",
      "quote": "string",
      "interpretation": "string"
    }
  ],
  "createdAt": "ISO 8601 datetime"
}
```

**Errors:**
- `400` - Conversation not ended or already evaluated
- `404` - Conversation not found
- `500` - Gemini API error or validation error

---

#### Get Evaluation
```
GET /api/conversations/:id/evaluate
```

Returns the saved evaluation for a conversation.

**Errors:**
- `404` - Evaluation not found

---

#### Get Evaluation Report
```
GET /api/reports/:id
```

**Response (200):**
```json
{
  "report": {
    "conversation": {
      "id": "integer",
      "status": "string",
      "turn_count": "integer",
      "messages": []
    },
    "scenario": {
      "id": "integer",
      "name": "string",
      "company": "string",
      "product": "string",
      "persona": "string",
      "difficulty": "string",
      "objective": "string"
    },
    "evaluation": {
      "overall_score": "integer",
      "objective_achieved": "boolean",
      "report": {
        "scores": {},
        "strengths": ["string"],
        "improvements": ["string"],
        "summary": "string",
        "evidence": []
      }
    }
  }
}
```

**Errors:**
- `404` - Report not found

---

#### List Evaluation Reports
```
GET /api/reports
```

Returns only conversations with saved evaluations.

**Query Parameters:**
- `page` (optional, default: 1)
- `limit` (optional, default: 20, max: 50)
- `status` (optional, enum: active|completed|ended)
- `scenario_id` (optional, filter by scenario)

**Response (200):**
```json
{
  "reports": [
    {
      "id": "integer",
      "scenario_id": "integer",
      "scenario_name": "string",
      "status": "string",
      "overall_score": "integer",
      "created_at": "ISO 8601 datetime"
    }
  ],
  "pagination": {
    "page": "integer",
    "limit": "integer",
    "total": "integer",
    "pages": "integer"
  }
}
```

---

### Simulation History

#### List Conversations (History)
```
GET /api/conversations
```

**Query Parameters:**
- `status` (optional, enum: active|completed|ended)
- `page` (optional, default: 1)
- `limit` (optional, default: 20, max: 50)
- `scenario_id` (optional, filter by scenario)

**Response (200):**
```json
{
  "conversations": [
    {
      "id": "integer",
      "scenario_id": "integer",
      "scenario_name": "string",
      "status": "string",
      "turn_count": "integer",
      "objective_achieved": "boolean",
      "overall_score": "integer|null",
      "eval_objective_achieved": "boolean|null",
      "persona": "string",
      "created_at": "ISO 8601 datetime",
      "ended_at": "ISO 8601 datetime|null"
    }
  ],
  "pagination": {
    "page": "integer",
    "limit": "integer",
    "total": "integer",
    "pages": "integer"
  },
  "stats": {
    "active": "integer",
    "completed": "integer",
    "ended": "integer"
  }
}
```

---

## Error Response Format
All error responses follow this structure:
```json
{
  "error": {
    "code": "string (e.g., VALIDATION_ERROR, NOT_FOUND, GEMINI_ERROR)",
    "message": "string (human-readable)",
    "details": "object|null (optional, e.g., Zod validation issues)"
  }
}
```

---

## Rate Limiting & Constraints
- **Turn limit:** Default 20, max 50 per conversation
- **Message length:** Max 2000 characters
- **Gemini timeout:** 30 seconds per request
- **Request timeout:** 35 seconds (Express)

---

## Versioning
API version is indicated by the URL prefix `/api`. Future versions will use `/api/v2`, `/api/v3`, etc.

---

## Changelog
| Version | Date | Changes |
|---------|------|---------|
| v1.0 | 2026-12-09 | Initial MVP API specification |