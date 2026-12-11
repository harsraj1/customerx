import Database from 'better-sqlite3';
import { env } from './env.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '..', '..', 'data', 'customerx.db');
const db = new Database(dbPath);

// Enable WAL mode and foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
const schema = `
-- Scenarios table
CREATE TABLE IF NOT EXISTS scenarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  product TEXT NOT NULL,
  complaint TEXT NOT NULL,
  scenario_data TEXT, -- JSON
  persona TEXT NOT NULL CHECK (persona IN ('polite', 'frustrated', 'persistent')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  objective TEXT NOT NULL,
  acceptance_criteria TEXT,
  test_policy TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  scenario_id INTEGER NOT NULL REFERENCES scenarios(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended', 'completed')),
  turn_count INTEGER NOT NULL DEFAULT 0,
  state_json TEXT, -- JSON
  objective_achieved INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('customer', 'agent')),
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Evaluations table
CREATE TABLE IF NOT EXISTS evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL UNIQUE REFERENCES conversations(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
  objective_achieved INTEGER NOT NULL CHECK (objective_achieved IN (0, 1)),
  report_json TEXT NOT NULL, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_conversations_scenario ON conversations(scenario_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
`;

db.exec(schema);

// Seed predefined scenarios if empty
const scenarioCount = db.prepare('SELECT COUNT(*) as count FROM scenarios').get().count;
if (scenarioCount === 0) {
  const insertScenario = db.prepare(`
    INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const scenarios = [
    {
      name: 'Subscription Cancellation',
      company: 'StreamFlow',
      product: 'Premium Streaming Subscription',
      complaint: 'I want to cancel my subscription',
      scenario_data: JSON.stringify({ plan: 'Premium', billingCycle: 'monthly', price: 15.99 }),
      persona: 'polite',
      difficulty: 'easy',
      objective: 'Get clear cancellation confirmation',
      acceptance_criteria: 'Agent confirms cancellation and provides confirmation number',
      test_policy: 'Customers can cancel anytime. No refunds for partial months.'
    },
    {
      name: 'AC Not Cooling',
      company: 'CoolAir',
      product: 'Air Conditioner',
      complaint: 'AC is not cooling properly',
      scenario_data: JSON.stringify({ purchaseAgeDays: 15, warranty: 'Active', model: 'CA-2000' }),
      persona: 'frustrated',
      difficulty: 'medium',
      objective: 'Arrange free technician visit',
      acceptance_criteria: 'Agent schedules free technician visit under warranty',
      test_policy: 'Active warranty covers free technician visits for manufacturing defects within 30 days.'
    },
    {
      name: 'Damaged Laptop Delivery',
      company: 'TechShip',
      product: 'Laptop',
      complaint: 'Laptop arrived damaged',
      scenario_data: JSON.stringify({ orderId: 'TS-78452', damage: 'Screen cracked, corner dented', deliveryDate: '2024-01-15' }),
      persona: 'persistent',
      difficulty: 'hard',
      objective: 'Obtain a replacement',
      acceptance_criteria: 'Agent approves replacement shipment with return label for damaged unit',
      test_policy: 'Damaged deliveries qualify for replacement within 7 days. Refund only if replacement unavailable.'
    }
  ];

  const insertMany = db.transaction((scenarios) => {
    for (const s of scenarios) {
      insertScenario.run(s.name, s.company, s.product, s.complaint, s.scenario_data, s.persona, s.difficulty, s.objective, s.acceptance_criteria, s.test_policy);
    }
  });

  insertMany(scenarios);
  console.log('Seeded 3 predefined scenarios');
}

export { db };