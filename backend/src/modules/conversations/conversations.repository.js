import { db } from '../../config/database.js';
import { safeJsonParse, safeJsonStringify, parseJsonField, withTransaction } from '../../utils/db.js';

export const conversationsRepository = {
  findAll(filters = {}) {
    let query = `
      SELECT c.*, s.name as scenario_name, s.company, s.persona, s.difficulty,
             e.overall_score, e.objective_achieved as eval_objective_achieved
      FROM conversations c
      LEFT JOIN scenarios s ON c.scenario_id = s.id
      LEFT JOIN evaluations e ON c.id = e.conversation_id
    `;
    const conditions = [];
    const params = [];

    if (filters.scenario_id) {
      conditions.push('c.scenario_id = ?');
      params.push(filters.scenario_id);
    }
    if (filters.status) {
      conditions.push('c.status = ?');
      params.push(filters.status);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY c.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
    }
    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(filters.offset);
    }

    const rows = db.prepare(query).all(...params);
    return rows.map(row => ({
      ...row,
      state_json: parseJsonField(row, 'state_json')
    }));
  },

  countAll(filters = {}) {
    const conditions = [];
    const params = [];

    if (filters.scenario_id) {
      conditions.push('scenario_id = ?');
      params.push(filters.scenario_id);
    }
    if (filters.status) {
      conditions.push('status = ?');
      params.push(filters.status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return db.prepare(`SELECT COUNT(*) as count FROM conversations ${whereClause}`).get(...params).count;
  },

  countByStatus() {
    const counts = { active: 0, completed: 0, ended: 0 };
    const rows = db.prepare('SELECT status, COUNT(*) as count FROM conversations GROUP BY status').all();
    for (const row of rows) {
      counts[row.status] = row.count;
    }
    return counts;
  },

  findById(id) {
    const row = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);
    if (!row) return null;
    return {
      ...row,
      state_json: parseJsonField(row, 'state_json')
    };
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO conversations (scenario_id, status, turn_count, state_json, objective_achieved)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.scenario_id,
      data.status || 'active',
      data.turn_count || 0,
      safeJsonStringify(data.state_json),
      data.objective_achieved ? 1 : 0
    );
    return this.findById(result.lastInsertRowid);
  },

  update(id, data) {
    const fields = [];
    const values = [];

    const allowedFields = ['status', 'turn_count', 'state_json', 'objective_achieved', 'ended_at'];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`);
        if (field === 'state_json') {
          values.push(safeJsonStringify(data[field]));
        } else if (field === 'objective_achieved') {
          values.push(data[field] ? 1 : 0);
        } else {
          values.push(data[field]);
        }
      }
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.prepare(`UPDATE conversations SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  },

  delete(id) {
    const result = db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getMessages(conversationId) {
    const rows = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC').all(conversationId);
    return rows;
  },

  addMessage(conversationId, sender, content) {
    const stmt = db.prepare(`
      INSERT INTO messages (conversation_id, sender, content)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(conversationId, sender, content);
    return db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
  },

  getWithMessages(id) {
    const conversation = this.findById(id);
    if (!conversation) return null;
    conversation.messages = this.getMessages(id);
    return conversation;
  }
};