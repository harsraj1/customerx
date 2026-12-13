import { conversationsRepository } from '../conversations/conversations.repository.js';
import { scenariosRepository } from '../scenarios/scenarios.repository.js';
import { evaluationService } from '../evaluation/evaluation.service.js';
import { executeSql, parseJsonField } from '../../config/database.js';

export const reportsService = {
  async getReport(conversationId) {
    const conversation = await conversationsRepository.getWithMessages(conversationId);
    if (!conversation) return null;

    const scenario = await scenariosRepository.findById(conversation.scenario_id);
    const evaluation = await evaluationService.getByConversationId(conversationId);

    return {
      conversation: {
        id: conversation.id,
        scenario_id: conversation.scenario_id,
        status: conversation.status,
        turn_count: conversation.turn_count,
        objective_achieved: Boolean(conversation.objective_achieved),
        created_at: conversation.created_at,
        ended_at: conversation.ended_at,
        messages: conversation.messages
      },
      scenario: scenario ? {
        id: scenario.id,
        name: scenario.name,
        company: scenario.company,
        product: scenario.product,
        complaint: scenario.complaint,
        persona: scenario.persona,
        difficulty: scenario.difficulty,
        objective: scenario.objective,
        acceptance_criteria: scenario.acceptance_criteria,
        test_policy: scenario.test_policy
      } : null,
      evaluation: evaluation ? {
        overall_score: evaluation.overall_score,
        objective_achieved: evaluation.objective_achieved,
        report: evaluation.report
      } : null
    };
  },

  async getHistory(filters = {}) {
    const limit = filters.limit || 20;
    const page = filters.page || 1;
    const offset = (page - 1) * limit;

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

    query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await executeSql(query, params);

    const totalQuery = `
      SELECT COUNT(*) as count
      FROM conversations c
      LEFT JOIN evaluations e ON c.id = e.conversation_id
      ${conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : ''}
    `;
    const countResult = await executeSql(totalQuery, params.slice(0, -2));
    const total = countResult ? countResult[0].count : 0;

    return {
      reports: rows.map(row => ({
        id: row.id,
        scenario_id: row.scenario_id,
        scenario_name: row.scenario_name,
        company: row.company,
        persona: row.persona,
        difficulty: row.difficulty,
        status: row.status,
        turn_count: row.turn_count,
        objective_achieved: Boolean(row.objective_achieved),
        overall_score: row.overall_score,
        eval_objective_achieved: row.eval_objective_achieved ? Boolean(row.eval_objective_achieved) : null,
        created_at: row.created_at,
        ended_at: row.ended_at
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }
};