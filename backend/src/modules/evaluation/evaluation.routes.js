import express from 'express';
import { evaluationController } from './evaluation.controller.js';
import { validate, validateParams } from '../../middleware/validation.js';
import { evaluateConversationSchema, conversationParamsSchema } from './evaluation.validation.js';

const router = express.Router();

router.post('/:id/evaluate', validateParams(conversationParamsSchema), validate(evaluateConversationSchema), evaluationController.evaluate);
router.get('/:id/evaluate', validateParams(conversationParamsSchema), evaluationController.getReport);

export default router;