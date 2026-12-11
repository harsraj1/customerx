import { z } from 'zod';

export const startConversationSchema = z.object({
  scenario_id: z.number().int().positive(),
  persona: z.enum(['polite', 'frustrated', 'persistent']),
  difficulty: z.enum(['easy', 'medium', 'hard'])
});

export const sendMessageSchema = z.object({
  message: z.string().min(1).max(2000)
});

export const conversationParamsSchema = z.object({
  id: z.string().transform(val => parseInt(val, 10)).refine(val => !isNaN(val) && val > 0, 'Invalid conversation ID')
});

export const listConversationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  scenario_id: z.coerce.number().int().positive().optional(),
  status: z.enum(['active', 'ended', 'completed']).optional()
});