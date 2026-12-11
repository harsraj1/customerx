# CustomerX Database Schema

## Overview
SQLite database for local MVP persistence. Uses `better-sqlite3` for synchronous, zero-configuration access. Schema version: 1.0 (MVP).

---

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────────┐       ┌─────────────┐
│  scenarios  │────<──│  conversations  │──>────│  messages   │
└─────────────┘       └────────┬────────┘       └─────────────┘
                               │
                               │ 1:1
                               ▼
                        ┌──────────────┐
                        │ evaluations  │
                        └──────────────┘
```

- **scenarios** → **conversations**: One-to-Many
- **conversations** → **messages**: One-to-Many
- **conversations** → **evaluations**: One-to-One (optional)

---

## Tables

### 1. scenarios
Stores predefined and custom customer scenarios.

```sql
CREATE TABLE scenarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  product TEXT NOT NULL,
  complaint TEXT NOT NULL,
  scenario_data TEXT,           -- JSON: flexible facts (purchaseAgeDays, warranty, etc.)
  persona TEXT NOT NULL,        -- polite | frustrated | persistent
  difficulty TEXT NOT NULL,     -- easy | medium | hard
  objective TEXT NOT NULL,
  acceptance_criteria TEXT,     -- JSON or text: success conditions
  test_policy TEXT,             -- JSON or text: supplied policies
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_scenarios_persona ON scenarios(persona);
CREATE INDEX idx_scenarios_difficulty ON scenarios(difficulty);
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PK, AUTOINCREMENT | Unique identifier |
| name | TEXT | NOT NULL | Scenario display name |
| company | TEXT | NOT NULL | Fictional company name |
| product | TEXT | NOT NULL | Product/service name |
| complaint | TEXT | NOT NULL | Customer complaint summary |
| scenario_data | TEXT | NULLABLE | JSON object with flexible facts |
| persona | TEXT | NOT NULL, CHECK | Customer personality |
| difficulty | TEXT | NOT NULL, CHECK | Difficulty level |
| objective | TEXT | NOT NULL | Customer's goal |
| acceptance_criteria | TEXT | NULLABLE | Success conditions (JSON/text) |
| test_policy | TEXT | NULLABLE | Company policies for evaluation (JSON/text) |
| created_at | DATETIME | DEFAULT NOW | Creation timestamp |
| updated_at | DATETIME | DEFAULT NOW | Last update timestamp |

**Example scenario_data:**
```json
{
  "purchaseAgeDays": 15,
  "warranty": "Active",
  "orderNumber": "ORD-TEST-12345",
  "accountTier": "Premium"
}
```

---

### 2. conversations
Stores each simulation session with its state.

```sql
CREATE TABLE conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  scenario_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',  -- active | completed | ended
  turn_count INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,               -- JSON: full structured state
  objective_achieved BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
);

CREATE INDEX idx_conversations_scenario ON conversations(scenario_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_created ON conversations(created_at DESC);
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PK, AUTOINCREMENT | Unique identifier |
| scenario_id | INTEGER | NOT NULL, FK | Reference to scenario |
| status | TEXT | NOT NULL, DEFAULT, CHECK | active | completed | ended |
| turn_count | INTEGER | NOT NULL, DEFAULT 0 | Number of exchanges |
| state_json | TEXT | NOT NULL | Full conversation state (JSON) |
| objective_achieved | BOOLEAN | NOT NULL, DEFAULT 0 | Whether customer goal met |
| created_at | DATETIME | DEFAULT NOW | Session start |
| ended_at | DATETIME | NULLABLE | Session end |

**Example state_json:**
```json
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
  },
  "disclosedFacts": ["purchaseAgeDays", "warranty"],
  "agentCommitments": ["Will check warranty coverage"],
  "escalationLevel": 1
}
```

---

### 3. messages
Stores individual chat messages within a conversation.

```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  sender TEXT NOT NULL,           -- customer | agent
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created ON messages(created_at);
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PK, AUTOINCREMENT | Unique identifier |
| conversation_id | INTEGER | NOT NULL, FK | Parent conversation |
| sender | TEXT | NOT NULL, CHECK | customer | agent |
| content | TEXT | NOT NULL | Message text |
| created_at | DATETIME | DEFAULT NOW | Timestamp |

---

### 4. evaluations
Stores AI-generated evaluation reports for completed conversations.

```sql
CREATE TABLE evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL UNIQUE,
  overall_score INTEGER NOT NULL,       -- 0-100
  objective_achieved BOOLEAN NOT NULL,
  report_json TEXT NOT NULL,            -- Full structured report
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE INDEX idx_evaluations_conversation ON evaluations(conversation_id);
```

**Columns:**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INTEGER | PK, AUTOINCREMENT | Unique identifier |
| conversation_id | INTEGER | NOT NULL, UNIQUE, FK | One-to-one with conversation |
| overall_score | INTEGER | NOT NULL, CHECK (0-100) | Aggregated quality score |
| objective_achieved | BOOLEAN | NOT NULL | Independent objective assessment |
| report_json | TEXT | NOT NULL | Full evaluation report (JSON) |
| created_at | DATETIME | DEFAULT NOW | Evaluation timestamp |

**Example report_json:**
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
  "strengths": ["Professional communication", "Acknowledged frustration"],
  "improvements": ["Did not confirm technician visit", "Missed warranty detail"],
  "summary": "The agent understood the complaint but did not achieve the customer's objective.",
  "evidence": [
    {
      "dimension": "resolution",
      "quote": "I can offer you a 10% discount on your next purchase",
      "interpretation": "Agent offered retention discount instead of addressing AC repair"
    }
  ]
}
```

---

## Triggers

### Auto-update `updated_at` on scenarios
```sql
CREATE TRIGGER update_scenarios_timestamp
AFTER UPDATE ON scenarios
BEGIN
  UPDATE scenarios SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
```

### Auto-increment turn_count on message insert
```sql
CREATE TRIGGER increment_turn_count
AFTER INSERT ON messages
WHEN NEW.sender = 'agent'
BEGIN
  UPDATE conversations
  SET turn_count = turn_count + 1
  WHERE id = NEW.conversation_id;
END;
```

---

## Indexes Summary
| Index | Table | Columns | Purpose |
|-------|-------|---------|---------|
| idx_scenarios_persona | scenarios | persona | Filter by persona |
| idx_scenarios_difficulty | scenarios | difficulty | Filter by difficulty |
| idx_conversations_scenario | conversations | scenario_id | Join conversations→scenarios |
| idx_conversations_status | conversations | status | Filter active/completed |
| idx_conversations_created | conversations | created_at DESC | History pagination |
| idx_messages_conversation | messages | conversation_id | Fetch transcript |
| idx_messages_created | messages | created_at | Message ordering |
| idx_evaluations_conversation | evaluations | conversation_id | One-to-one lookup |

---

## Seed Data (Predefined Scenarios)

### Scenario 1: Subscription Cancellation
```sql
INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy) VALUES
('Subscription Cancellation', 'StreamFlow', 'Streaming Subscription',
 'Customer wants to cancel subscription',
 '{"plan": "Premium", "billingCycle": "Monthly", "monthsActive": 6}',
 'frustrated', 'medium',
 'Obtain clear cancellation confirmation',
 '{"cancellationConfirmed": true, "noRetentionPressure": true}',
 'Company policy allows cancellation at any time with no penalty');
```

### Scenario 2: AC Not Cooling
```sql
INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy) VALUES
('AC Not Cooling', 'CoolAir', 'Air Conditioner',
 'AC is not cooling properly',
 '{"purchaseAgeDays": 15, "warranty": "Active", "model": "CA-3000"}',
 'frustrated', 'medium',
 'Arrange a free technician visit',
 '{"technicianScheduled": true, "noCharge": true}',
 'Warranty covers free technician visits for manufacturing defects within 30 days');
```

### Scenario 3: Damaged Laptop Delivery
```sql
INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy) VALUES
('Damaged Laptop Delivery', 'TechStore', 'Laptop',
 'Laptop arrived damaged',
 '{"orderNumber": "TS-LAP-7890", "damageType": "Screen crack", "deliveryDate": "2026-12-01"}',
 'persistent', 'hard',
 'Obtain a replacement laptop',
 '{"replacementApproved": true, "returnArranged": true}',
 'Damaged-on-delivery items qualify for replacement within 7 days with photo evidence');
```

---

## Migration Strategy
**v1.0:** No migrations needed (fresh database).  
**Future:** Use a migration table (`schema_migrations`) with versioned SQL files.

```sql
CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Connection & Usage (Backend)

```javascript
// backend/src/config/database.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../../data/customerx.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
import { readFileSync } from 'fs';
const schema = readFileSync(path.resolve(__dirname, '../db/schema.sql'), 'utf8');
db.exec(schema);

export default db;
```

---

## Backup & Recovery
- **Backup:** Copy `data/customerx.db` file
- **Recovery:** Replace database file (app must be stopped)
- **Export:** Use SQLite `.dump` or custom JSON export scripts

---

## Constraints & Validation
All validation happens at application layer (Zod schemas). Database constraints:
- Foreign keys with CASCADE delete
- CHECK constraints on enum columns
- UNIQUE on `evaluations.conversation_id`
- NOT NULL on required fields

---

## Changelog
| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-12-09 | Initial MVP schema |