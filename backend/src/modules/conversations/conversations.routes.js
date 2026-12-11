import express from 'express';
import { conversationsController } from './conversations.controller.js';
import { validate, validateParams, validateQuery } from '../../middleware/validation.js';
import { startConversationSchema, sendMessageSchema, conversationParamsSchema, listConversationsQuerySchema } from './conversations.validation.js';

const router = express.Router();

router.post('/start', validate(startConversationSchema), conversationsController.start);
router.post('/:id/message', validateParams(conversationParamsSchema), validate(sendMessageSchema), conversationsController.sendMessage);
router.post('/:id/end', validateParams(conversationParamsSchema), conversationsController.end);
router.get('/:id', validateParams(conversationParamsSchema), conversationsController.get);
router.get('/', validateQuery(listConversationsQuerySchema), conversationsController.list);

export default router;