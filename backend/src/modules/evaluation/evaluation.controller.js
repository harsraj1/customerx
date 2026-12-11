import { evaluationService } from './evaluation.service.js';

export const evaluationController = {
  async evaluate(req, res) {
    const evaluation = await evaluationService.evaluate(req.params.id);
    res.json({ evaluation });
  },

  async getReport(req, res) {
    const evaluation = await evaluationService.getByConversationId(req.params.id);
    if (!evaluation) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Evaluation not found', details: {} }
      });
    }
    res.json({ evaluation });
  }
};