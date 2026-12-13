import { conversationsRepository } from '../conversations/conversations.repository.js';
import { scenariosRepository } from '../scenarios/scenarios.repository.js';
import { evaluatorEngine } from '../../services/ai-engine/evaluator.engine.js';
import { executeSql } from '../../config/database.js';
import { safeJsonStringify } from '../../utils/json.js';
import { AppError } from '../../middleware/errorHandler.js';

export const evaluationService = {
  async evaluate(conversationId) {
    const conversation = await conversationsRepository.getWithMessages(conversationId);
    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', { id: conversationId }, 404);
    }

    if (conversation.status === 'active') {
      throw new AppError('CONVERSATION_ACTIVE', 'Cannot evaluate active conversation. End it first.', { status: conversation.status }, 400);
    }

    // Check if evaluation already exists
    const existing = await executeSql('SELECT * FROM evaluations WHERE conversation_id = ?', [conversationId]);
    if (existing && existing.length > 0) {
      return evaluationService.formatEvaluation(existing[0]);
    }

    const scenario = await scenariosRepository.findById(conversation.scenario_id);
    if (!scenario) {
      throw new AppError('NOT_FOUND', 'Scenario not found', {}, 500);
    }

    // Generate evaluation
    const report = await evaluatorEngine.evaluateConversation(scenario, conversation.messages);
    const validatedReport = evaluatorEngine.validateEvaluation(report);

    // Save evaluation using raw SQL
    await executeSql(`
      INSERT INTO evaluations (conversation_id, overall_score, objective_achieved, report_json)
      VALUES (?, ?, ?, ?)
    `, [
      conversationId,
      validatedReport.overallScore,
      validatedReport.objectiveAchieved ? 1 : 0,
      safeJsonStringify(validatedReport)
    ]);

    // Update conversation objective_achieved
    await conversationsRepository.update(conversationId, {
      objective_achieved: validatedReport.objectiveAchieved ? 1 : 0
    });

    return evaluationService.getByConversationId(conversationId);
  },

  async getByConversationId(conversationId) {
    const rows = await executeSql('SELECT * FROM evaluations WHERE conversation_id = ?', [conversationId]);
    if (!rows || rows.length === 0) return null;
    return evaluationService.formatEvaluation(rows[0]);
  },

  formatEvaluation(row) {
    return {
      id: row.id,
      conversation_id: row.conversation_id,
      overall_score: row.overall_score,
      objective_achieved: Boolean(row.objective_achieved),
      report: JSON.parse(row.report_json),
      created_at: row.created_at
    };
  }
};