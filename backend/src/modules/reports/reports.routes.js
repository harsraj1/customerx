import express from 'express';
import { reportsController } from './reports.controller.js';
import { validateParams } from '../../middleware/validation.js';
import { conversationParamsSchema } from '../conversations/conversations.validation.js';

const router = express.Router();

router.get('/:id', validateParams(conversationParamsSchema), reportsController.getReport);

export default router;