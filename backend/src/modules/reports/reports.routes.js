import express from 'express';
import { reportsController } from './reports.controller.js';
import { validateParams, validateQuery } from '../../middleware/validation.js';
import { conversationParamsSchema, listConversationsQuerySchema } from '../conversations/conversations.validation.js';

const router = express.Router();

router.get('/', validateQuery(listConversationsQuerySchema), reportsController.list);
router.get('/:id', validateParams(conversationParamsSchema), reportsController.getReport);

export default router;