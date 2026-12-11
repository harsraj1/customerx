import { db } from '../../config/database.js';
import { safeJsonParse, safeJsonStringify, parseJsonField, withTransaction } from '../../utils/db.js';

export const scenariosRepository = {
  findAll() {
    const rows = db.prepare('SELECT * FROM scenarios ORDER BY created_at DESC').all();
    return rows.map(row => ({
      ...row,
      scenario_data: parseJsonField(row, 'scenario_data')
    }));
  },

  findById(id) {
    const row = db.prepare('SELECT * FROM scenarios WHERE id = ?').get(id);
    if (!row) return null;
    return {
      ...row,
      scenario_data: parseJsonField(row, 'scenario_data')
    };
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      data.name,
      data.company,
      data.product,
      data.complaint,
      safeJsonStringify(data.scenario_data),
      data.persona,
      data.difficulty,
      data.objective,
      data.acceptance_criteria || null,
      data.test_policy || null
    );
    return this.findById(result.lastInsertRowid);
  },

  update(id, data) {
    const fields = [];
    const values = [];

    const allowedFields = ['name', 'company', 'product', 'complaint', 'scenario_data', 'persona', 'difficulty', 'objective', 'acceptance_criteria', 'test_policy'];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`);
        if (field === 'scenario_data') {
          values.push(safeJsonStringify(data[field]));
        } else {
          values.push(data[field]);
        }
      }
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.prepare(`UPDATE scenarios SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  },

  delete(id) {
    const result = db.prepare('DELETE FROM scenarios WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getPredefined() {
    return this.findAll();
  }
};