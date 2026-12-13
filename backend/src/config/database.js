// backend/src/config/database.js
import { createClient } from '@libsql/client';
import { env } from './env.js';

// Create Turso client using environment variables
// These are set in Vercel dashboard or .env locally
const tursoUrl = env.LIBSQL_CONNECTION_URL;
const tursoAuthToken = env.LIBSQL_AUTH_TOKEN;

let turso = null;

if (!tursoUrl || !tursoAuthToken) {
  console.warn('⚠️ Turso env vars not set. Using in-memory fallback.');
} else {
  turso = createClient({
    url: tursoUrl,
    authToken: tursoAuthToken
  });
}

export { turso };

export function parseJsonField(row, fieldName, fallback = null) {
  const value = row[fieldName];
  if (value === null || value === undefined) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// Execute SQL against Turso database
export async function executeSql(sql, params = []) {
  if (!turso) {
    // Fallback: simple in-memory storage for development
    // In production, this will fail if Turso vars not set
    throw new Error('Turso database not configured. Set LIBSQL_CONNECTION_URL and LIBSQL_AUTH_TOKEN.');
  }

  try {
    const result = await turso.execute(sql, params);
    // Turso returns { rows: [...], columns: [...] }
    return result.rows || [];
  } catch (error) {
    console.error('❌ SQL execution error:', error.message);
    throw error;
  }
}

// Initialize database: run schema + seed scenarios
export async function initDatabase() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS scenarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      product TEXT NOT NULL,
      complaint TEXT NOT NULL,
      scenario_data TEXT,
      persona TEXT NOT NULL CHECK (persona IN ('polite', 'frustrated', 'persistent')),
      difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
      objective TEXT NOT NULL,
      acceptance_criteria TEXT,
      test_policy TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scenario_id INTEGER NOT NULL REFERENCES scenarios(id),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended', 'completed')),
      turn_count INTEGER NOT NULL DEFAULT 0,
      state_json TEXT,
      objective_achieved INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME
    )`,
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender TEXT NOT NULL CHECK (sender IN ('customer', 'agent')),
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL UNIQUE REFERENCES conversations(id) ON DELETE CASCADE,
      overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 0 AND 100),
      objective_achieved INTEGER NOT NULL CHECK (objective_achieved IN (0, 1)),
      report_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_conversations_scenario ON conversations(scenario_id)`,
    `CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id)`,
    `CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status)`
  ];

  for (const stmt of statements) {
    await executeSql(stmt);
  }

  // Seed predefined scenarios if table empty
  const countResult = await executeSql('SELECT COUNT(*) as count FROM scenarios');
  console.log('[initDatabase] Scenario count:', countResult);
  const count = countResult[0]?.count || 0;
  if (count === 0) {
    const insertScenario = `
      INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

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

    for (const s of scenarios) {
      await executeSql(insertScenario, [
        s.name, s.company, s.product, s.complaint, s.scenario_data,
        s.persona, s.difficulty, s.objective, s.acceptance_criteria, s.test_policy
      ]);
    }
    console.log('✅ Seeded 3 predefined scenarios');
  }
}