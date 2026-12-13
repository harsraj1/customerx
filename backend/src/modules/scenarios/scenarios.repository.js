import { executeSql, parseJsonField } from '../../config/database.js';
import { safeJsonStringify } from '../../utils/json.js';

export const scenariosRepository = {
  async findAll() {
    const rows = await executeSql('SELECT * FROM scenarios ORDER BY created_at DESC');
    return rows.map(row => ({
      ...row,
      scenario_data: parseJsonField(row, 'scenario_data')
    }));
  },

  async findById(id) {
    const rows = await executeSql('SELECT * FROM scenarios WHERE id = ?', [id]);
    const row = rows[0];
    if (!row) return null;
    return {
      ...row,
      scenario_data: parseJsonField(row, 'scenario_data')
    };
  },

  async create(data) {
    const result = await executeSql(`
      INSERT INTO scenarios (name, company, product, complaint, scenario_data, persona, difficulty, objective, acceptance_criteria, test_policy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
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
    ]);
    return this.findById(result.lastInsertRowid || result.insertId || 0);
  },

  async update(id, data) {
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
    await executeSql(
      `UPDATE scenarios SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return this.findById(id);
  },

  async delete(id) {
    const result = await executeSql('DELETE FROM scenarios WHERE id = ?', [id]);
    return (result.changes > 0);
  },

  async getPredefined() {
    return this.findAll();
  }
};