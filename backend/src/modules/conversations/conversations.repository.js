import { executeSql, parseJsonField } from '../../config/database.js';
import { safeJsonStringify } from '../../utils/json.js';

export const conversationsRepository = {
  async findAll(filters = {}) {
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

    const rows = await executeSql(query, params);
    return rows.map(row => ({
      ...row,
      state_json: parseJsonField(row, 'state_json')
    }));
  },

  async countAll(filters = {}) {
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
    const countResult = await executeSql(`SELECT COUNT(*) as count FROM conversations ${whereClause}`, params);
    return countResult[0].count;
  },

  async countByStatus() {
    const counts = { active: 0, completed: 0, ended: 0 };
    const rows = await executeSql('SELECT status, COUNT(*) as count FROM conversations GROUP BY status');
    for (const row of rows) {
      counts[row.status] = row.count;
    }
    return counts;
  },

  async findById(id) {
    const rows = await executeSql('SELECT * FROM conversations WHERE id = ?', [id]);
    const row = rows[0];
    if (!row) return null;
    return {
      ...row,
      state_json: parseJsonField(row, 'state_json')
    };
  },

  async create(data) {
    const rows = await executeSql(`
      INSERT INTO conversations (scenario_id, status, turn_count, state_json, objective_achieved)
      VALUES (?, ?, ?, ?, ?)
      RETURNING id
    `, [
      data.scenario_id,
      data.status || 'active',
      data.turn_count || 0,
      safeJsonStringify(data.state_json),
      data.objective_achieved ? 1 : 0
    ]);
    const row = rows[0];
    if (!row) {
      throw new Error('Failed to create conversation');
    }
    const conversation = await this.findById(row.id);
    if (!conversation) {
      throw new Error('Failed to retrieve created conversation');
    }
    return conversation;
  },

  async update(id, data) {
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
    await executeSql(
      `UPDATE conversations SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return this.findById(id);
  },

  async delete(id) {
    const result = await executeSql('DELETE FROM conversations WHERE id = ?', [id]);
    return (result.changes > 0);
  },

  async getMessages(conversationId) {
    const rows = await executeSql('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', [conversationId]);
    return rows;
  },

  async addMessage(conversationId, sender, content) {
    const rows = await executeSql(
      'INSERT INTO messages (conversation_id, sender, content) VALUES (?, ?, ?) RETURNING *',
      [conversationId, sender, content]
    );
    const message = rows[0];
    if (!message) {
      throw new Error('Failed to create conversation message');
    }
    return message;
  },

  async getWithMessages(id) {
    const conversation = await this.findById(id);
    if (!conversation) return null;
    conversation.messages = await this.getMessages(id);
    return conversation;
  }
};