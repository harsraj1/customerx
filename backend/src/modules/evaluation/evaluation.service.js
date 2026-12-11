import { conversationsRepository } from '../conversations/conversations.repository.js';
import { scenariosRepository } from '../scenarios/scenarios.repository.js';
import { evaluatorEngine } from '../../services/ai-engine/evaluator.engine.js';
import { db } from '../../config/database.js';
import { safeJsonStringify, withTransaction } from '../../utils/db.js';
import { AppError } from '../../middleware/errorHandler.js';

export const evaluationService = {
  async evaluate(conversationId) {
    const conversation = conversationsRepository.getWithMessages(conversationId);
    if (!conversation) {
      throw new AppError('NOT_FOUND', 'Conversation not found', { id: conversationId }, 404);
    }

    if (conversation.status === 'active') {
      throw new AppError('CONVERSATION_ACTIVE', 'Cannot evaluate active conversation. End it first.', { status: conversation.status }, 400);
    }

    // Check if evaluation already exists
    const existing = db.prepare('SELECT * FROM evaluations WHERE conversation_id = ?').get(conversationId);
    if (existing) {
      return this.formatEvaluation(existing);
    }

    const scenario = scenariosRepository.findById(conversation.scenario_id);
    if (!scenario) {
      throw new AppError('NOT_FOUND', 'Scenario not found', {}, 500);
    }

    // Generate evaluation
    const report = await evaluatorEngine.evaluateConversation(scenario, conversation.messages);
    const validatedReport = evaluatorEngine.validateEvaluation(report);

    // Save evaluation
    return withTransaction(() => {
      const stmt = db.prepare(`
        INSERT INTO evaluations (conversation_id, overall_score, objective_achieved, report_json)
        VALUES (?, ?, ?, ?)
      `);
      stmt.run(
        conversationId,
        validatedReport.overallScore,
        validatedReport.objectiveAchieved ? 1 : 0,
        safeJsonStringify(validatedReport)
      );

      // Update conversation objective_achieved
      conversationsRepository.update(conversationId, {
        objective_achieved: validatedReport.objectiveAchieved ? 1 : 0
      });

      return this.getByConversationId(conversationId);
    });
  },

  async getByConversationId(conversationId) {
    const row = db.prepare('SELECT * FROM evaluations WHERE conversation_id = ?').get(conversationId);
    if (!row) return null;
    return this.formatEvaluation(row);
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